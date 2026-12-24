import type { Context } from 'hono';
import { renderProjectMarkdown } from '@/shared/markdown';
import {
    createProjectSchema,
    importProjectSchema,
    updateProjectSchema,
} from '@/shared/schemas';
import type { UsecaserService } from '../services/project.service';
import { parseJsonBody, requireParam } from './http-parse';

export class ProjectController {
    constructor(private readonly service: UsecaserService) {}

    list = (c: Context) => {
        return c.json({ data: this.service.listProjects() });
    };

    show = (c: Context) => {
        const project = this.service.getProjectBundle(
            requireParam(c, 'projectId'),
        );
        return c.json({ data: project });
    };

    create = async (c: Context) => {
        const input = await parseJsonBody(c, createProjectSchema);
        const created = this.service.createProject(input);
        return c.json({ data: created }, 201);
    };

    update = async (c: Context) => {
        const input = await parseJsonBody(c, updateProjectSchema);
        const updated = this.service.updateProject(
            requireParam(c, 'projectId'),
            input,
        );
        return c.json({ data: updated });
    };

    remove = (c: Context) => {
        this.service.deleteProject(requireParam(c, 'projectId'));
        return c.json({ data: { deleted: true } });
    };

    markdown = (c: Context) => {
        const project = this.service.getProjectBundle(
            requireParam(c, 'projectId'),
        );
        const groupByParam = c.req.query('groupBy');
        const groupBy = groupByParam === 'capability' ? 'capability' : 'role';
        const markdown = renderProjectMarkdown(project, { groupBy });
        return c.text(markdown, 200, {
            'content-type': 'text/markdown; charset=utf-8',
        });
    };

    exportBundle = (c: Context) => {
        const project = this.service.getProjectBundle(
            requireParam(c, 'projectId'),
        );
        return c.json(project);
    };

    importBundle = async (c: Context) => {
        const input = await parseJsonBody(c, importProjectSchema);
        const created = this.service.importProject(input);
        return c.json({ data: created }, 201);
    };
}
