import { Hono } from 'hono';
import { existsSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { ProjectController } from './controllers/project.controller';
import { UsecaseController } from './controllers/usecase.controller';
import { openDatabase } from './db/database';
import { AppError } from './lib/errors';
import { registerApiRoutes } from './routes/api.routes';
import { UsecaserService } from './services/project.service';

export interface CreateAppOptions {
    dbPath?: string;
    staticDir?: string;
    seedIfEmpty?: boolean;
}

export function createApp(options: CreateAppOptions = {}) {
    const db = openDatabase(options.dbPath);
    const service = new UsecaserService(db);

    if (options.seedIfEmpty && service.listProjects().length === 0) {
        service.createProject({
            name: 'Sample: SaaS Billing',
            description:
                'Starter workspace showing User Types, shared capabilities, and "When..." scenarios.',
            seedStarter: true,
        });
    }

    const app = new Hono();
    const projectController = new ProjectController(service);
    const usecaseController = new UsecaseController(service);

    app.get('/health', (c) => c.text('ok', 200));
    app.get('/ready', (c) => {
        db.query('SELECT 1').get();
        return c.text('ok', 200);
    });

    registerApiRoutes(app, projectController, usecaseController);

    app.all('/api/*', (c) =>
        c.json(
            {
                error: {
                    code: 'NOT_FOUND',
                    message: 'API route not found',
                    details: [],
                },
            },
            404,
        ),
    );

    const staticDir =
        options.staticDir ?? resolve(process.cwd(), 'dist', 'client');
    if (existsSync(staticDir)) {
        app.get('*', async (c) => {
            const reqPath = c.req.path === '/' ? '/index.html' : c.req.path;
            const safeRel = normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
            const candidate = join(staticDir, safeRel);
            const file = Bun.file(candidate);
            if (await file.exists()) {
                return new Response(file);
            }
            const fallback = Bun.file(join(staticDir, 'index.html'));
            if (await fallback.exists()) {
                return new Response(fallback, {
                    headers: { 'content-type': 'text/html; charset=utf-8' },
                });
            }
            return c.text('Not found', 404);
        });
    }

    app.onError((err, c) => {
        if (err instanceof AppError) {
            return c.json(
                {
                    error: {
                        code: err.code,
                        message: err.message,
                        details: err.details,
                    },
                },
                err.status,
            );
        }
        console.error(err);
        return c.json(
            {
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'Unexpected server error',
                    details: [],
                },
            },
            500,
        );
    });

    return {
        app,
        service,
        close: () => db.close(),
    };
}
