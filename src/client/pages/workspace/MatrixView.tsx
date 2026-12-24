import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
    filterAndSortCapabilities,
    type ProjectModel,
} from '@/client/adapters/project.adapter';
import {
    Badge,
    Card,
    Checkbox,
    EmptyState,
    SectionHeader,
    Table,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from '@/client/components/ui';
import {
    capabilityStatusLabel,
    capabilityStatusTone,
    type CapabilityStatus,
} from '@/shared/schemas';
import { CapabilityFilterBar } from './CapabilityFilterBar';

export interface MatrixViewProps {
    project: ProjectModel;
    busy: boolean;
    onToggleRole: (capabilityId: string, roleId: string) => Promise<void>;
    onJumpToBuilder: () => void;
}

export function MatrixView({ project, busy, onToggleRole }: MatrixViewProps) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<'all' | CapabilityStatus>('all');
    const [sortBy, setSortBy] = useState<'order' | 'title' | 'status'>('order');

    const filteredCaps = useMemo(
        () =>
            filterAndSortCapabilities(project.capabilities, {
                search,
                status,
                sortBy,
                sortDir: 'asc',
            }),
        [project.capabilities, search, status, sortBy],
    );

    if (project.userTypes.length === 0 || project.capabilities.length === 0) {
        return (
            <EmptyState
                icon={<ShieldCheck className="h-6 w-6" />}
                title="Matrix needs User Types and Capabilities"
                description="Add at least one user type and one capability in Builder to toggle cross-role access."
            />
        );
    }

    return (
        <Card>
            <div className="flex flex-col gap-4">
                <SectionHeader
                    microLabel="Permissions & Scope"
                    title="Role × Capability Matrix"
                    description="Check or uncheck user types to share capabilities without duplicating scenarios."
                />

                <CapabilityFilterBar
                    searchPlaceholder="Search capabilities or scenarios..."
                    search={search}
                    status={status}
                    sortBy={sortBy}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onSortChange={setSortBy}
                />

                {filteredCaps.length === 0 ? (
                    <EmptyState
                        title="No matching capabilities"
                        description="Adjust your search term or status filter."
                    />
                ) : (
                    <Table>
                        <TableHead>
                            <tr>
                                <TableHeaderCell>Capability</TableHeaderCell>
                                <TableHeaderCell>Status</TableHeaderCell>
                                <TableHeaderCell>Scenarios</TableHeaderCell>
                                {project.userTypes.map((role) => (
                                    <TableHeaderCell key={role.id}>
                                        {role.name}
                                    </TableHeaderCell>
                                ))}
                            </tr>
                        </TableHead>
                        <tbody>
                            {filteredCaps.map((cap) => (
                                <TableRow key={cap.id}>
                                    <TableCell className="font-medium">
                                        {cap.title}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            tone={
                                                capabilityStatusTone[
                                                    cap.status
                                                ] ?? 'neutral'
                                            }
                                        >
                                            {capabilityStatusLabel[cap.status]}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {cap.scenarios.length}
                                    </TableCell>
                                    {project.userTypes.map((role) => {
                                        const checked =
                                            cap.userTypeIds.includes(role.id);
                                        const isLast =
                                            checked &&
                                            cap.userTypeIds.length <= 1;
                                        return (
                                            <TableCell key={role.id}>
                                                <Checkbox
                                                    aria-label={`${cap.title} for ${role.name}`}
                                                    checked={checked}
                                                    disabled={isLast || busy}
                                                    onChange={() =>
                                                        onToggleRole(
                                                            cap.id,
                                                            role.id,
                                                        )
                                                    }
                                                />
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
        </Card>
    );
}
