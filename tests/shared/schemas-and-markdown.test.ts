import { describe, expect, test } from 'bun:test';
import {
    capabilityStatusTone,
    createCapabilitySchema,
    createProjectSchema,
    createScenarioSchema,
    type ProjectBundle,
} from '@/shared/schemas';
import { renderProjectMarkdown } from '@/shared/markdown';

describe('shared Zod schemas', () => {
    test('rejects blank project name and trims valid name', () => {
        expect(createProjectSchema.safeParse({ name: '   ' }).success).toBe(
            false,
        );
        const parsed = createProjectSchema.parse({
            name: '  Paupahan  ',
            description: '  Rent tracker  ',
        });
        expect(parsed.name).toBe('Paupahan');
        expect(parsed.description).toBe('Rent tracker');
    });

    test('requires at least one userTypeId when creating a capability', () => {
        const res = createCapabilitySchema.safeParse({
            title: 'Submit ticket',
            userTypeIds: [],
        });
        expect(res.success).toBe(false);
    });

    test('allows optional givenText on scenario while requiring whenText and thenText', () => {
        expect(
            createScenarioSchema.safeParse({
                whenText: 'User clicks save',
                thenText: '',
            }).success,
        ).toBe(false);

        const valid = createScenarioSchema.parse({
            whenText: 'User clicks save',
            thenText: 'Project is persisted',
        });
        expect(valid.givenText).toBe('');
        expect(valid.userTypeId).toBeNull();
    });

    test('maps capability statuses to closed UI tones', () => {
        expect(capabilityStatusTone.draft).toBe('neutral');
        expect(capabilityStatusTone.ready).toBe('info');
        expect(capabilityStatusTone.done).toBe('success');
    });
});

describe('renderProjectMarkdown', () => {
    const sample: ProjectBundle = {
        id: 'p1',
        name: 'Paupahan',
        description: 'Property management spec',
        createdAt: '2026-12-24T00:00:00.000Z',
        updatedAt: '2026-12-24T00:00:00.000Z',
        userTypes: [
            {
                id: 'ut-tenant',
                projectId: 'p1',
                name: 'Tenant',
                description: 'Rents a unit',
                sortOrder: 0,
            },
            {
                id: 'ut-admin',
                projectId: 'p1',
                name: 'Admin',
                description: 'Manages platform',
                sortOrder: 1,
            },
        ],
        capabilities: [
            {
                id: 'cap-1',
                projectId: 'p1',
                title: 'View monthly invoices',
                notes: 'PDF download supported',
                status: 'ready',
                sortOrder: 0,
                userTypeIds: ['ut-tenant', 'ut-admin'],
                scenarios: [
                    {
                        id: 'sc-1',
                        capabilityId: 'cap-1',
                        userTypeId: null,
                        givenText: 'User is signed in',
                        whenText: 'User opens Billing tab',
                        thenText: 'Invoices list loads sorted by due date',
                        sortOrder: 0,
                    },
                    {
                        id: 'sc-2',
                        capabilityId: 'cap-1',
                        userTypeId: 'ut-admin',
                        givenText: '',
                        whenText: 'Admin filters by overdue status',
                        thenText: 'Only unpaid invoices across units appear',
                        sortOrder: 1,
                    },
                ],
            },
        ],
    };

    test('renders grouped by user type with shared tags and role-scoped scenarios', () => {
        const md = renderProjectMarkdown(sample, { groupBy: 'role' });
        expect(md).toContain('# Paupahan');
        expect(md).toContain('## User Type: Tenant');
        expect(md).toContain('## User Type: Admin');
        expect(md).toContain('### View monthly invoices');
        expect(md).toContain('Shared with: Admin');
        expect(md).toContain(
            '**Given** User is signed in **When** User opens Billing tab → **Then** Invoices list loads sorted by due date',
        );
        expect(md).toContain(
            '**When** Admin filters by overdue status → **Then** Only unpaid invoices across units appear',
        );

        const tenantSection = md.split('## User Type: Admin')[0] ?? '';
        expect(tenantSection).not.toContain('Admin filters by overdue status');
    });

    test('renders grouped by capability with assigned roles and role badges', () => {
        const md = renderProjectMarkdown(sample, { groupBy: 'capability' });
        expect(md).toContain('## View monthly invoices');
        expect(md).toContain('**User Types:** Tenant, Admin');
        expect(md).toContain('[Only: Admin]');
    });
});
