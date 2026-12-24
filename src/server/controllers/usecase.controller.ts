import type { Context } from 'hono';
import {
    createCapabilitySchema,
    createScenarioSchema,
    createUserTypeSchema,
    updateCapabilitySchema,
    updateScenarioSchema,
    updateUserTypeSchema,
} from '@/shared/schemas';
import type { UsecaserService } from '../services/project.service';
import { parseJsonBody, requireParam } from './http-parse';

export class UsecaseController {
    constructor(private readonly service: UsecaserService) {}

    createUserType = async (c: Context) => {
        const input = await parseJsonBody(c, createUserTypeSchema);
        const created = this.service.createUserType(
            requireParam(c, 'projectId'),
            input,
        );
        return c.json({ data: created }, 201);
    };

    updateUserType = async (c: Context) => {
        const input = await parseJsonBody(c, updateUserTypeSchema);
        const updated = this.service.updateUserType(
            requireParam(c, 'id'),
            input,
        );
        return c.json({ data: updated });
    };

    deleteUserType = (c: Context) => {
        this.service.deleteUserType(requireParam(c, 'id'));
        return c.json({ data: { deleted: true } });
    };

    createCapability = async (c: Context) => {
        const input = await parseJsonBody(c, createCapabilitySchema);
        const created = this.service.createCapability(
            requireParam(c, 'projectId'),
            input,
        );
        return c.json({ data: created }, 201);
    };

    updateCapability = async (c: Context) => {
        const input = await parseJsonBody(c, updateCapabilitySchema);
        const updated = this.service.updateCapability(
            requireParam(c, 'id'),
            input,
        );
        return c.json({ data: updated });
    };

    deleteCapability = (c: Context) => {
        this.service.deleteCapability(requireParam(c, 'id'));
        return c.json({ data: { deleted: true } });
    };

    createScenario = async (c: Context) => {
        const input = await parseJsonBody(c, createScenarioSchema);
        const created = this.service.createScenario(
            requireParam(c, 'capabilityId'),
            input,
        );
        return c.json({ data: created }, 201);
    };

    updateScenario = async (c: Context) => {
        const input = await parseJsonBody(c, updateScenarioSchema);
        const updated = this.service.updateScenario(
            requireParam(c, 'id'),
            input,
        );
        return c.json({ data: updated });
    };

    deleteScenario = (c: Context) => {
        this.service.deleteScenario(requireParam(c, 'id'));
        return c.json({ data: { deleted: true } });
    };
}
