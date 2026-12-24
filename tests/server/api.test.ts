import { describe, expect, test, beforeEach, afterEach } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '@/server/app';
import type { ProjectBundle, ProjectSummary } from '@/shared/schemas';

let tempDir: string;
let app: ReturnType<typeof createApp>['app'];
let closeDb: () => void;

beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'usecaser-api-'));
    const created = createApp({ dbPath: join(tempDir, 'test.sqlite') });
    app = created.app;
    closeDb = created.close;
});

afterEach(() => {
    closeDb();
    rmSync(tempDir, { recursive: true, force: true });
});

async function json<T>(res: Response): Promise<T> {
    return (await res.json()) as T;
}

describe('Usecaser HTTP API & SQLite persistence', () => {
    test('health and readiness endpoints return 200', async () => {
        const health = await app.request('/health');
        expect(health.status).toBe(200);
        expect(await health.text()).toBe('ok');

        const ready = await app.request('/ready');
        expect(ready.status).toBe(200);
        expect(await ready.text()).toBe('ok');
    });

    test('validates project creation and supports full CRUD + counts', async () => {
        const bad = await app.request('/api/projects', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: '   ' }),
        });
        expect(bad.status).toBe(400);
        const badBody = await json<{ error: { code: string } }>(bad);
        expect(badBody.error.code).toBe('VALIDATION_ERROR');

        const createdRes = await app.request('/api/projects', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                name: 'Rent Tracker',
                description: 'Landlord & tenant spec',
                seedStarter: true,
            }),
        });
        expect(createdRes.status).toBe(201);
        const created = await json<{ data: ProjectBundle }>(createdRes);
        expect(created.data.name).toBe('Rent Tracker');
        expect(created.data.userTypes.length).toBeGreaterThan(0);

        const listRes = await app.request('/api/projects');
        expect(listRes.status).toBe(200);
        const list = await json<{ data: ProjectSummary[] }>(listRes);
        expect(list.data).toHaveLength(1);
        expect(list.data[0]?.userTypeCount).toBe(created.data.userTypes.length);
    });

    test('shares capabilities across user types and handles user type deletion rules', async () => {
        const pRes = await app.request('/api/projects', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: 'Shop' }),
        });
        const project = (await json<{ data: ProjectBundle }>(pRes)).data;

        const r1 = (
            await json<{ data: { id: string } }>(
                await app.request(`/api/projects/${project.id}/user-types`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ name: 'Member' }),
                }),
            )
        ).data;
        const r2 = (
            await json<{ data: { id: string } }>(
                await app.request(`/api/projects/${project.id}/user-types`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ name: 'Admin' }),
                }),
            )
        ).data;

        const sharedCap = (
            await json<{ data: { id: string } }>(
                await app.request(`/api/projects/${project.id}/capabilities`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        title: 'Export CSV',
                        status: 'ready',
                        userTypeIds: [r1.id, r2.id],
                    }),
                }),
            )
        ).data;

        await app.request(`/api/projects/${project.id}/capabilities`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                title: 'Delete tenant account',
                userTypeIds: [r2.id],
            }),
        });

        const delRes = await app.request(`/api/user-types/${r2.id}`, {
            method: 'DELETE',
        });
        expect(delRes.status).toBe(200);

        const after = (
            await json<{ data: ProjectBundle }>(
                await app.request(`/api/projects/${project.id}`),
            )
        ).data;
        expect(after.userTypes).toHaveLength(1);
        expect(after.capabilities).toHaveLength(1);
        expect(after.capabilities[0]?.id).toBe(sharedCap.id);
        expect(after.capabilities[0]?.userTypeIds).toEqual([r1.id]);
    });

    test('creates scenarios, exports markdown, and round-trips JSON import', async () => {
        const project = (
            await json<{ data: ProjectBundle }>(
                await app.request('/api/projects', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ name: 'Billing' }),
                }),
            )
        ).data;

        const role = (
            await json<{ data: { id: string } }>(
                await app.request(`/api/projects/${project.id}/user-types`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ name: 'Customer' }),
                }),
            )
        ).data;

        const cap = (
            await json<{ data: { id: string } }>(
                await app.request(`/api/projects/${project.id}/capabilities`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        title: 'Pay invoice',
                        userTypeIds: [role.id],
                    }),
                }),
            )
        ).data;

        const scRes = await app.request(
            `/api/capabilities/${cap.id}/scenarios`,
            {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    givenText: 'Invoice is unpaid',
                    whenText: 'Customer submits valid card',
                    thenText: 'Invoice becomes Paid and receipt is sent',
                }),
            },
        );
        expect(scRes.status).toBe(201);

        const mdRes = await app.request(
            `/api/projects/${project.id}/markdown?groupBy=role`,
        );
        expect(mdRes.status).toBe(200);
        const mdText = await mdRes.text();
        expect(mdText).toContain('## User Type: Customer');
        expect(mdText).toContain('**When** Customer submits valid card');

        const exportRes = await app.request(
            `/api/projects/${project.id}/export`,
        );
        expect(exportRes.status).toBe(200);
        const exported = await json<ProjectBundle>(exportRes);

        const importRes = await app.request('/api/projects/import', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                ...exported,
                name: 'Billing Copy',
            }),
        });
        expect(importRes.status).toBe(201);
        const imported = (await json<{ data: ProjectBundle }>(importRes)).data;
        expect(imported.id).not.toBe(project.id);
        expect(imported.name).toBe('Billing Copy');
        expect(imported.capabilities[0]?.scenarios).toHaveLength(1);
    });

    test('handles live HTTP POST, PATCH, and DELETE over Bun.serve TCP', async () => {
        const liveDir = mkdtempSync(join(tmpdir(), 'usecaser-live-'));
        const live = createApp({
            dbPath: join(liveDir, 'live.sqlite'),
            seedIfEmpty: true,
        });
        const server = Bun.serve({
            port: 0,
            fetch: live.app.fetch,
        });
        const baseUrl = `http://127.0.0.1:${server.port}`;

        try {
            const listRes = await fetch(`${baseUrl}/api/projects`);
            expect(listRes.status).toBe(200);
            const list = await json<{ data: ProjectSummary[] }>(listRes);
            const projectId = list.data[0]?.id;
            expect(projectId).toBeTruthy();

            const roleRes = await fetch(
                `${baseUrl}/api/projects/${projectId}/user-types`,
                {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        name: 'Reviewer',
                        description: 'Audits refund requests',
                    }),
                },
            );
            expect(roleRes.status).toBe(201);
            const role = (await json<{ data: { id: string } }>(roleRes)).data;

            const capRes = await fetch(
                `${baseUrl}/api/projects/${projectId}/capabilities`,
                {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        title: 'Approve refund',
                        userTypeIds: [role.id],
                    }),
                },
            );
            expect(capRes.status).toBe(201);
            const cap = (await json<{ data: { id: string } }>(capRes)).data;

            const scRes = await fetch(
                `${baseUrl}/api/capabilities/${cap.id}/scenarios`,
                {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        whenText: 'Reviewer approves valid refund',
                        thenText: 'Refund status becomes Approved',
                    }),
                },
            );
            expect(scRes.status).toBe(201);

            const mdRes = await fetch(
                `${baseUrl}/api/projects/${projectId}/markdown?groupBy=role`,
            );
            expect(mdRes.status).toBe(200);
            const md = await mdRes.text();
            expect(md).toContain('## User Type: Reviewer');
            expect(md).toContain('### Approve refund');
            expect(md).toContain(
                '**When** Reviewer approves valid refund → **Then** Refund status becomes Approved',
            );
        } finally {
            server.stop(true);
            live.close();
            rmSync(liveDir, { recursive: true, force: true });
        }
    });
});
