import {
    ProjectModel,
    ProjectSummaryModel,
    type RawRecord,
} from '@/client/adapters/project.adapter';
import { http } from '@/client/lib/http';
import type { CapabilityStatus } from '@/shared/schemas';

export const usecaserApi = {
    async listProjects(): Promise<ProjectSummaryModel[]> {
        const res = await http.get<{ data: RawRecord[] }>('/projects');
        return (res.data.data ?? []).map(
            (item) => new ProjectSummaryModel(item),
        );
    },

    async getProject(projectId: string): Promise<ProjectModel> {
        const res = await http.get<{ data: RawRecord }>(
            `/projects/${projectId}`,
        );
        return new ProjectModel(res.data.data ?? {});
    },

    async createProject(payload: {
        name: string;
        description?: string;
        seedStarter?: boolean;
    }): Promise<ProjectModel> {
        const res = await http.post<{ data: RawRecord }>('/projects', payload);
        return new ProjectModel(res.data.data ?? {});
    },

    async updateProject(
        projectId: string,
        payload: { name?: string; description?: string },
    ): Promise<ProjectModel> {
        const res = await http.patch<{ data: RawRecord }>(
            `/projects/${projectId}`,
            payload,
        );
        return new ProjectModel(res.data.data ?? {});
    },

    async deleteProject(projectId: string): Promise<void> {
        await http.delete(`/projects/${projectId}`);
    },

    async importProject(payload: unknown): Promise<ProjectModel> {
        const res = await http.post<{ data: RawRecord }>(
            '/projects/import',
            payload,
        );
        return new ProjectModel(res.data.data ?? {});
    },

    async exportProjectJson(projectId: string): Promise<RawRecord> {
        const res = await http.get<RawRecord>(`/projects/${projectId}/export`);
        return res.data;
    },

    async createUserType(
        projectId: string,
        payload: { name: string; description?: string },
    ): Promise<void> {
        await http.post(`/projects/${projectId}/user-types`, payload);
    },

    async updateUserType(
        id: string,
        payload: { name?: string; description?: string },
    ): Promise<void> {
        await http.patch(`/user-types/${id}`, payload);
    },

    async deleteUserType(id: string): Promise<void> {
        await http.delete(`/user-types/${id}`);
    },

    async createCapability(
        projectId: string,
        payload: {
            title: string;
            notes?: string;
            status?: CapabilityStatus;
            userTypeIds: string[];
        },
    ): Promise<void> {
        await http.post(`/projects/${projectId}/capabilities`, payload);
    },

    async updateCapability(
        id: string,
        payload: {
            title?: string;
            notes?: string;
            status?: CapabilityStatus;
            userTypeIds?: string[];
        },
    ): Promise<void> {
        await http.patch(`/capabilities/${id}`, payload);
    },

    async deleteCapability(id: string): Promise<void> {
        await http.delete(`/capabilities/${id}`);
    },

    async createScenario(
        capabilityId: string,
        payload: {
            givenText?: string;
            whenText: string;
            thenText: string;
            userTypeId?: string | null;
        },
    ): Promise<void> {
        await http.post(`/capabilities/${capabilityId}/scenarios`, payload);
    },

    async updateScenario(
        id: string,
        payload: {
            givenText?: string;
            whenText?: string;
            thenText?: string;
            userTypeId?: string | null;
        },
    ): Promise<void> {
        await http.patch(`/scenarios/${id}`, payload);
    },

    async deleteScenario(id: string): Promise<void> {
        await http.delete(`/scenarios/${id}`);
    },
};
