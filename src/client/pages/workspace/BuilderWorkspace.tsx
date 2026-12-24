import { useMemo, useState } from 'react';
import { Layers, Users } from 'lucide-react';
import {
    filterAndSortCapabilities,
    type ProjectModel,
} from '@/client/adapters/project.adapter';
import { EmptyState } from '@/client/components/ui';
import type { CapabilityStatus } from '@/shared/schemas';
import { CapabilityCard } from './CapabilityCard';
import { CapabilityFilterBar } from './CapabilityFilterBar';
import { QuickCapabilityForm } from './QuickCapabilityForm';
import { UserTypeRail } from './UserTypeRail';

export interface BuilderWorkspaceProps {
    project: ProjectModel;
    activeRoleId: string;
    setActiveRoleId: (id: string) => void;
    busy: boolean;
    onToggleRole: (capId: string, roleId: string) => Promise<void>;
    onChangeStatus: (capId: string, status: CapabilityStatus) => Promise<void>;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function BuilderWorkspace({
    project,
    activeRoleId,
    setActiveRoleId,
    busy,
    onToggleRole,
    onChangeStatus,
    onRunMutation,
}: BuilderWorkspaceProps) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | CapabilityStatus>(
        'all',
    );
    const [sortBy, setSortBy] = useState<'order' | 'title' | 'status'>('order');

    const capabilityCounts = useMemo(() => {
        const counts = new Map<string, number>();
        for (const role of project.userTypes) {
            counts.set(role.id, project.capabilitiesForRole(role.id).length);
        }
        return counts;
    }, [project]);

    const activeRole =
        project.userTypes.find((ut) => ut.id === activeRoleId) ?? null;

    const visibleCapabilities = useMemo(() => {
        if (!activeRole) return [];
        return filterAndSortCapabilities(
            project.capabilitiesForRole(activeRole.id),
            {
                search,
                status: statusFilter,
                sortBy,
                sortDir: 'asc',
            },
        );
    }, [project, activeRole, search, statusFilter, sortBy]);

    const roleCapsCount = activeRole
        ? project.capabilitiesForRole(activeRole.id).length
        : 0;

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_1fr]">
            <UserTypeRail
                projectId={project.id}
                userTypes={project.userTypes}
                activeRoleId={activeRole?.id ?? ''}
                capabilityCounts={capabilityCounts}
                busy={busy}
                onSelectRole={setActiveRoleId}
                onRunMutation={onRunMutation}
            />

            <section className="flex flex-col gap-4">
                {activeRole ? (
                    <>
                        <QuickCapabilityForm
                            projectId={project.id}
                            activeRole={activeRole}
                            allRoles={project.userTypes}
                            busy={busy}
                            onRunMutation={onRunMutation}
                        />
                        <CapabilityFilterBar
                            searchPlaceholder="Search capabilities & scenarios..."
                            search={search}
                            status={statusFilter}
                            sortBy={sortBy}
                            onSearchChange={setSearch}
                            onStatusChange={setStatusFilter}
                            onSortChange={setSortBy}
                        />
                        {visibleCapabilities.length === 0 ? (
                            <EmptyState
                                icon={<Layers className="h-6 w-6" />}
                                title={
                                    roleCapsCount === 0
                                        ? `No capabilities for ${activeRole.name} yet`
                                        : 'No capabilities match your filter'
                                }
                                description={`Type what ${activeRole.name} can do above, then add "When..." scenarios inside each capability.`}
                            />
                        ) : (
                            <div className="flex flex-col gap-4">
                                {visibleCapabilities.map((cap) => (
                                    <CapabilityCard
                                        key={cap.id}
                                        capability={cap}
                                        activeRoleId={activeRole.id}
                                        allRoles={project.userTypes}
                                        busy={busy}
                                        onToggleRole={onToggleRole}
                                        onChangeStatus={onChangeStatus}
                                        onRunMutation={onRunMutation}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <EmptyState
                        icon={<Users className="h-6 w-6" />}
                        title="Add your first User Type"
                        description="Start on the left by adding who uses your app (e.g., Guest, Customer, Admin)."
                    />
                )}
            </section>
        </div>
    );
}
