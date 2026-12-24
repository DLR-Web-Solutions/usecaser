import type { Database } from 'bun:sqlite';
import { z } from 'zod';
import {
    createCapabilitySchema,
    createProjectSchema,
    createScenarioSchema,
    createUserTypeSchema,
    importProjectSchema,
    updateCapabilitySchema,
    updateProjectSchema,
    updateScenarioSchema,
    updateUserTypeSchema,
    type CapabilityDTO,
    type ProjectBundle,
    type ProjectSummary,
    type ScenarioDTO,
    type UserTypeDTO,
} from '@/shared/schemas';
import { AppError, notFoundError } from '../lib/errors';
import { CapabilityRepository } from '../repositories/capability.repository';
import { ProjectRepository } from '../repositories/project.repository';
import { ScenarioRepository } from '../repositories/scenario.repository';
import { UserTypeRepository } from '../repositories/user-type.repository';
import { seedStarterProjectData } from './starter-seed';

export class UsecaserService {
    private readonly projectRepo: ProjectRepository;
    private readonly userTypeRepo: UserTypeRepository;
    private readonly capabilityRepo: CapabilityRepository;
    private readonly scenarioRepo: ScenarioRepository;

    constructor(private readonly db: Database) {
        this.projectRepo = new ProjectRepository(db);
        this.userTypeRepo = new UserTypeRepository(db);
        this.capabilityRepo = new CapabilityRepository(db);
        this.scenarioRepo = new ScenarioRepository(db);
    }

    listProjects(): ProjectSummary[] {
        return this.projectRepo.listSummaries();
    }

    getProjectBundle(projectId: string): ProjectBundle {
        const project = this.projectRepo.findById(projectId);
        if (!project) {
            throw notFoundError('Project');
        }
        const userTypes = this.userTypeRepo.listByProject(projectId);
        const rawCaps = this.capabilityRepo.listByProject(projectId);
        const scenarios = this.scenarioRepo.listByProject(projectId);

        const scenariosByCap = new Map<string, ScenarioDTO[]>();
        for (const sc of scenarios) {
            const list = scenariosByCap.get(sc.capabilityId) ?? [];
            list.push(sc);
            scenariosByCap.set(sc.capabilityId, list);
        }

        const capabilities: CapabilityDTO[] = rawCaps.map((cap) => ({
            ...cap,
            scenarios: scenariosByCap.get(cap.id) ?? [],
        }));

        return {
            id: project.id,
            name: project.name,
            description: project.description,
            createdAt: project.created_at,
            updatedAt: project.updated_at,
            userTypes,
            capabilities,
        };
    }

    createProject(input: z.infer<typeof createProjectSchema>): ProjectBundle {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        const tx = this.db.transaction(() => {
            this.projectRepo.insert({
                id,
                name: input.name,
                description: input.description,
                now,
            });
            if (input.seedStarter) {
                seedStarterProjectData({
                    projectId: id,
                    now,
                    userTypeRepo: this.userTypeRepo,
                    capabilityRepo: this.capabilityRepo,
                    scenarioRepo: this.scenarioRepo,
                });
            }
        });
        tx();
        return this.getProjectBundle(id);
    }

    updateProject(
        projectId: string,
        input: z.infer<typeof updateProjectSchema>,
    ): ProjectBundle {
        const updated = this.projectRepo.update(projectId, {
            ...input,
            now: new Date().toISOString(),
        });
        if (!updated) {
            throw notFoundError('Project');
        }
        return this.getProjectBundle(projectId);
    }

    deleteProject(projectId: string): void {
        if (!this.projectRepo.delete(projectId)) {
            throw notFoundError('Project');
        }
    }

    createUserType(
        projectId: string,
        input: z.infer<typeof createUserTypeSchema>,
    ): UserTypeDTO {
        if (!this.projectRepo.findById(projectId)) {
            throw notFoundError('Project');
        }
        const now = new Date().toISOString();
        const created = this.userTypeRepo.insert({
            id: crypto.randomUUID(),
            projectId,
            name: input.name,
            description: input.description,
            sortOrder: this.userTypeRepo.nextSortOrder(projectId),
            now,
        });
        this.projectRepo.touch(projectId, now);
        return created;
    }

    updateUserType(
        id: string,
        input: z.infer<typeof updateUserTypeSchema>,
    ): UserTypeDTO {
        const updated = this.userTypeRepo.update(id, input);
        if (!updated) {
            throw notFoundError('User type');
        }
        this.projectRepo.touch(updated.projectId, new Date().toISOString());
        return updated;
    }

    deleteUserType(id: string): void {
        const existing = this.userTypeRepo.findById(id);
        if (!existing) {
            throw notFoundError('User type');
        }
        const tx = this.db.transaction(() => {
            this.userTypeRepo.delete(id);
            this.capabilityRepo.deleteOrphanedInProject(existing.projectId);
            this.projectRepo.touch(
                existing.projectId,
                new Date().toISOString(),
            );
        });
        tx();
    }

    private assertUserTypesInProject(
        projectId: string,
        userTypeIds: string[],
    ): void {
        const validIds = new Set(
            this.userTypeRepo.listByProject(projectId).map((ut) => ut.id),
        );
        for (const id of userTypeIds) {
            if (!validIds.has(id)) {
                throw new AppError(
                    400,
                    'VALIDATION_ERROR',
                    'Referenced user type does not belong to this project',
                );
            }
        }
    }

    createCapability(
        projectId: string,
        input: z.infer<typeof createCapabilitySchema>,
    ): CapabilityDTO {
        if (!this.projectRepo.findById(projectId)) {
            throw notFoundError('Project');
        }
        this.assertUserTypesInProject(projectId, input.userTypeIds);
        const now = new Date().toISOString();
        const created = this.capabilityRepo.insert({
            id: crypto.randomUUID(),
            projectId,
            title: input.title,
            notes: input.notes,
            status: input.status,
            sortOrder: this.capabilityRepo.nextSortOrder(projectId),
            userTypeIds: input.userTypeIds,
            now,
        });
        this.projectRepo.touch(projectId, now);
        return { ...created, scenarios: [] };
    }

    updateCapability(
        id: string,
        input: z.infer<typeof updateCapabilitySchema>,
    ): CapabilityDTO {
        const existing = this.capabilityRepo.findById(id);
        if (!existing) {
            throw notFoundError('Capability');
        }
        if (input.userTypeIds) {
            this.assertUserTypesInProject(
                existing.projectId,
                input.userTypeIds,
            );
        }
        const updated = this.capabilityRepo.update(id, input);
        if (!updated) {
            throw notFoundError('Capability');
        }
        this.projectRepo.touch(existing.projectId, new Date().toISOString());
        const scenarios = this.scenarioRepo
            .listByProject(existing.projectId)
            .filter((sc) => sc.capabilityId === id);
        return { ...updated, scenarios };
    }

    deleteCapability(id: string): void {
        const existing = this.capabilityRepo.findById(id);
        if (!existing) {
            throw notFoundError('Capability');
        }
        this.capabilityRepo.delete(id);
        this.projectRepo.touch(existing.projectId, new Date().toISOString());
    }

    createScenario(
        capabilityId: string,
        input: z.infer<typeof createScenarioSchema>,
    ): ScenarioDTO {
        const cap = this.capabilityRepo.findById(capabilityId);
        if (!cap) {
            throw notFoundError('Capability');
        }
        if (input.userTypeId) {
            this.assertUserTypesInProject(cap.projectId, [input.userTypeId]);
        }
        const now = new Date().toISOString();
        const created = this.scenarioRepo.insert({
            id: crypto.randomUUID(),
            capabilityId,
            userTypeId: input.userTypeId,
            givenText: input.givenText,
            whenText: input.whenText,
            thenText: input.thenText,
            sortOrder: this.scenarioRepo.nextSortOrder(capabilityId),
            now,
        });
        this.projectRepo.touch(cap.projectId, now);
        return created;
    }

    updateScenario(
        id: string,
        input: z.infer<typeof updateScenarioSchema>,
    ): ScenarioDTO {
        const existing = this.scenarioRepo.findById(id);
        if (!existing) {
            throw notFoundError('Scenario');
        }
        const cap = this.capabilityRepo.findById(existing.capabilityId);
        if (!cap) {
            throw notFoundError('Capability');
        }
        if (input.userTypeId) {
            this.assertUserTypesInProject(cap.projectId, [input.userTypeId]);
        }
        const updated = this.scenarioRepo.update(id, input);
        if (!updated) {
            throw notFoundError('Scenario');
        }
        this.projectRepo.touch(cap.projectId, new Date().toISOString());
        return updated;
    }

    deleteScenario(id: string): void {
        const existing = this.scenarioRepo.findById(id);
        if (!existing) {
            throw notFoundError('Scenario');
        }
        const cap = this.capabilityRepo.findById(existing.capabilityId);
        this.scenarioRepo.delete(id);
        if (cap) {
            this.projectRepo.touch(cap.projectId, new Date().toISOString());
        }
    }

    importProject(input: z.infer<typeof importProjectSchema>): ProjectBundle {
        const projectId = crypto.randomUUID();
        const now = new Date().toISOString();
        const roleIdMap = new Map<string, string>();

        const tx = this.db.transaction(() => {
            this.projectRepo.insert({
                id: projectId,
                name: input.name,
                description: input.description,
                now,
            });
            for (const [idx, role] of input.userTypes.entries()) {
                const newRoleId = crypto.randomUUID();
                roleIdMap.set(role.id, newRoleId);
                this.userTypeRepo.insert({
                    id: newRoleId,
                    projectId,
                    name: role.name,
                    description: role.description,
                    sortOrder: role.sortOrder ?? idx,
                    now,
                });
            }
            for (const [capIdx, cap] of input.capabilities.entries()) {
                const mappedRoles = cap.userTypeIds
                    .map((oldId) => roleIdMap.get(oldId))
                    .filter((id): id is string => Boolean(id));
                if (mappedRoles.length === 0) {
                    throw new AppError(
                        400,
                        'VALIDATION_ERROR',
                        `Capability "${cap.title}" references unknown user types`,
                    );
                }
                const newCapId = crypto.randomUUID();
                this.capabilityRepo.insert({
                    id: newCapId,
                    projectId,
                    title: cap.title,
                    notes: cap.notes,
                    status: cap.status,
                    sortOrder: cap.sortOrder ?? capIdx,
                    userTypeIds: mappedRoles,
                    now,
                });
                for (const [scIdx, sc] of cap.scenarios.entries()) {
                    const mappedScope = sc.userTypeId
                        ? (roleIdMap.get(sc.userTypeId) ?? null)
                        : null;
                    this.scenarioRepo.insert({
                        id: crypto.randomUUID(),
                        capabilityId: newCapId,
                        userTypeId: mappedScope,
                        givenText: sc.givenText,
                        whenText: sc.whenText,
                        thenText: sc.thenText,
                        sortOrder: sc.sortOrder ?? scIdx,
                        now,
                    });
                }
            }
        });
        tx();
        return this.getProjectBundle(projectId);
    }
}
