import { useCallback, useEffect, useState } from 'react';
import type {
    ProjectModel,
    ProjectSummaryModel,
} from '@/client/adapters/project.adapter';
import { extractErrorMessage } from '@/client/lib/http';
import { usecaserApi } from '@/client/services/usecaser.api';
import type { CapabilityStatus } from '@/shared/schemas';

export type WorkspaceTab = 'builder' | 'matrix' | 'markdown';

export function useWorkspaceState() {
    const [projects, setProjects] = useState<ProjectSummaryModel[]>([]);
    const [activeProject, setActiveProject] = useState<ProjectModel | null>(
        null,
    );
    const [activeRoleId, setActiveRoleId] = useState<string>('');
    const [activeTab, setActiveTab] = useState<WorkspaceTab>('builder');
    const [loading, setLoading] = useState<boolean>(true);
    const [busy, setBusy] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const loadProject = useCallback(async (projectId: string) => {
        const model = await usecaserApi.getProject(projectId);
        setActiveProject(model);
        setActiveRoleId((prev) => {
            if (prev && model.userTypes.some((ut) => ut.id === prev)) {
                return prev;
            }
            return model.userTypes[0]?.id ?? '';
        });
    }, []);

    const refreshAll = useCallback(
        async (preferredProjectId?: string) => {
            setLoading(true);
            setError(null);
            try {
                const list = await usecaserApi.listProjects();
                setProjects(list);
                const targetId = preferredProjectId ?? list[0]?.id;
                if (targetId) {
                    await loadProject(targetId);
                } else {
                    setActiveProject(null);
                    setActiveRoleId('');
                }
            } catch (err) {
                setError(extractErrorMessage(err));
            } finally {
                setLoading(false);
            }
        },
        [loadProject],
    );

    useEffect(() => {
        void refreshAll();
    }, [refreshAll]);

    const runMutation = useCallback(
        async (action: () => Promise<string | void>) => {
            setBusy(true);
            setError(null);
            try {
                const nextProjectId = await action();
                const targetId = nextProjectId ?? activeProject?.id;
                const list = await usecaserApi.listProjects();
                setProjects(list);
                const resolvedId =
                    targetId && list.some((p) => p.id === targetId)
                        ? targetId
                        : list[0]?.id;
                if (resolvedId) {
                    await loadProject(resolvedId);
                } else {
                    setActiveProject(null);
                    setActiveRoleId('');
                }
            } catch (err) {
                setError(extractErrorMessage(err));
                throw err;
            } finally {
                setBusy(false);
            }
        },
        [activeProject?.id, loadProject],
    );

    const selectProject = useCallback(
        async (projectId: string) => {
            setLoading(true);
            setError(null);
            try {
                await loadProject(projectId);
            } catch (err) {
                setError(extractErrorMessage(err));
            } finally {
                setLoading(false);
            }
        },
        [loadProject],
    );

    const toggleCapabilityRole = useCallback(
        async (capabilityId: string, roleId: string) => {
            const cap = activeProject?.capabilities.find(
                (item) => item.id === capabilityId,
            );
            if (!cap) return;
            const exists = cap.userTypeIds.includes(roleId);
            if (exists && cap.userTypeIds.length <= 1) {
                setError(
                    'Each capability must remain assigned to at least one user type.',
                );
                return;
            }
            const nextIds = exists
                ? cap.userTypeIds.filter((id) => id !== roleId)
                : [...cap.userTypeIds, roleId];
            await runMutation(() =>
                usecaserApi.updateCapability(capabilityId, {
                    userTypeIds: nextIds,
                }),
            );
        },
        [activeProject, runMutation],
    );

    const updateCapabilityStatus = useCallback(
        async (capabilityId: string, status: CapabilityStatus) => {
            await runMutation(() =>
                usecaserApi.updateCapability(capabilityId, { status }),
            );
        },
        [runMutation],
    );

    return {
        projects,
        activeProject,
        activeRoleId,
        setActiveRoleId,
        activeTab,
        setActiveTab,
        loading,
        busy,
        error,
        clearError: () => setError(null),
        selectProject,
        runMutation,
        toggleCapabilityRole,
        updateCapabilityStatus,
        refreshAll,
    };
}
