import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');

describe('kit integrity', () => {
    test('required agent and context files exist', () => {
        for (const rel of [
            '.cursorrules',
            'CLAUDE.md',
            'AGENTS.md',
            'docs/00-context/project.md',
            'bin/doctor.sh',
            'bin/verify.sh',
            'bin/lint-ui.sh',
            'bin/dev.sh',
            'Dockerfile',
            '.env.example',
        ]) {
            expect(existsSync(join(root, rel))).toBe(true);
        }
    });

    test('agent rules mandate test-driven development', async () => {
        for (const rel of [
            '.cursorrules',
            'docs/04-standards/testing.md',
            'prompts/01-new-feature.md',
            'prompts/02-bug-fix.md',
        ]) {
            const text = await Bun.file(join(root, rel)).text();
            expect(text).toMatch(/test-driven|TDD|test-first/i);
        }

        const rules = await Bun.file(join(root, '.cursorrules')).text();
        expect(rules).toMatch(/RED\s*→\s*GREEN\s*→\s*REFACTOR/i);
        expect(rules.indexOf('TEST (red)')).toBeLessThan(
            rules.indexOf('IMPLEMENT (green)'),
        );
    });

    test('package scripts expose doctor, lint:ui, and verify', async () => {
        const pkg = await Bun.file(join(root, 'package.json')).json();
        expect(pkg.scripts.doctor).toContain('doctor');
        expect(pkg.scripts.verify).toContain('verify');
        expect(pkg.scripts['lint:ui']).toContain('lint-ui');
        expect(pkg.packageManager).toMatch(/^bun@/);
    });

    test('health template responds on /health', async () => {
        const port = 18765;
        const proc = Bun.spawn(['bun', 'src/server/health.ts'], {
            cwd: root,
            env: { ...process.env, PORT: String(port) },
            stdout: 'ignore',
            stderr: 'ignore',
        });
        try {
            let ok = false;
            for (let i = 0; i < 20; i++) {
                await Bun.sleep(50);
                try {
                    const res = await fetch(`http://127.0.0.1:${port}/health`);
                    if (res.ok) {
                        ok = true;
                        break;
                    }
                } catch {
                    // not ready yet
                }
            }
            expect(ok).toBe(true);
        } finally {
            proc.kill();
            await proc.exited;
        }
    });
});
