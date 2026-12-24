import { Hono } from 'hono';
import type { ProjectController } from '../controllers/project.controller';
import type { UsecaseController } from '../controllers/usecase.controller';

export function registerApiRoutes(
    app: Hono,
    projects: ProjectController,
    usecases: UsecaseController,
): void {
    app.get('/api/projects', projects.list);
    app.post('/api/projects', projects.create);
    app.post('/api/projects/import', projects.importBundle);
    app.get('/api/projects/:projectId', projects.show);
    app.patch('/api/projects/:projectId', projects.update);
    app.delete('/api/projects/:projectId', projects.remove);
    app.get('/api/projects/:projectId/markdown', projects.markdown);
    app.get('/api/projects/:projectId/export', projects.exportBundle);

    app.post('/api/projects/:projectId/user-types', usecases.createUserType);
    app.patch('/api/user-types/:id', usecases.updateUserType);
    app.delete('/api/user-types/:id', usecases.deleteUserType);

    app.post(
        '/api/projects/:projectId/capabilities',
        usecases.createCapability,
    );
    app.patch('/api/capabilities/:id', usecases.updateCapability);
    app.delete('/api/capabilities/:id', usecases.deleteCapability);

    app.post(
        '/api/capabilities/:capabilityId/scenarios',
        usecases.createScenario,
    );
    app.patch('/api/scenarios/:id', usecases.updateScenario);
    app.delete('/api/scenarios/:id', usecases.deleteScenario);
}
