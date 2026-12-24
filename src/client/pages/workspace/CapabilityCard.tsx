import { useState } from 'react';
import { Pencil, Share2, Trash2 } from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    Checkbox,
    Input,
    Select,
    Textarea,
} from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import {
    capabilityStatusLabel,
    capabilityStatusTone,
    type CapabilityDTO,
    type CapabilityStatus,
    type UserTypeDTO,
} from '@/shared/schemas';
import { QuickScenarioForm } from './QuickScenarioForm';
import { ScenarioItem } from './ScenarioItem';

export interface CapabilityCardProps {
    capability: CapabilityDTO;
    activeRoleId: string;
    allRoles: UserTypeDTO[];
    busy: boolean;
    onToggleRole: (capabilityId: string, roleId: string) => Promise<void>;
    onChangeStatus: (
        capabilityId: string,
        status: CapabilityStatus,
    ) => Promise<void>;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function CapabilityCard({
    capability,
    activeRoleId,
    allRoles,
    busy,
    onToggleRole,
    onChangeStatus,
    onRunMutation,
}: CapabilityCardProps) {
    const [editing, setEditing] = useState(false);
    const [showSharing, setShowSharing] = useState(false);
    const [titleDraft, setTitleDraft] = useState(capability.title);
    const [notesDraft, setNotesDraft] = useState(capability.notes);

    const assignedRoles = allRoles.filter((r) =>
        capability.userTypeIds.includes(r.id),
    );
    const sharedOtherRoles = assignedRoles.filter((r) => r.id !== activeRoleId);
    const visibleScenarios = capability.scenarios.filter(
        (sc) => sc.userTypeId === null || sc.userTypeId === activeRoleId,
    );

    const saveEdit = async () => {
        const trimmed = titleDraft.trim();
        if (!trimmed) return;
        await onRunMutation(() =>
            usecaserApi.updateCapability(capability.id, {
                title: trimmed,
                notes: notesDraft.trim(),
            }),
        );
        setEditing(false);
    };

    return (
        <Card>
            <div className="flex flex-col gap-3">
                {editing ? (
                    <div className="flex flex-col gap-2 border-b border-hairline pb-3">
                        <Input
                            label="Capability"
                            value={titleDraft}
                            onChange={(e) => setTitleDraft(e.target.value)}
                        />
                        <Textarea
                            label="Notes"
                            rows={2}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                        />
                        <div className="flex gap-2">
                            <Button size="sm" loading={busy} onClick={saveEdit}>
                                Save
                            </Button>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setEditing(false)}
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display text-base font-bold text-ink">
                                    {capability.title}
                                </h3>
                                <Badge
                                    tone={
                                        capabilityStatusTone[
                                            capability.status
                                        ] ?? 'neutral'
                                    }
                                >
                                    {capabilityStatusLabel[capability.status]}
                                </Badge>
                                {sharedOtherRoles.length > 0 ? (
                                    <Badge tone="neutral">
                                        Shared:{' '}
                                        {sharedOtherRoles
                                            .map((r) => r.name)
                                            .join(', ')}
                                    </Badge>
                                ) : null}
                            </div>
                            {capability.notes ? (
                                <p className="text-sm text-muted">
                                    {capability.notes}
                                </p>
                            ) : null}
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                            <Select
                                aria-label="Status"
                                value={capability.status}
                                onChange={(e) =>
                                    onChangeStatus(
                                        capability.id,
                                        e.target.value as CapabilityStatus,
                                    )
                                }
                                options={[
                                    { value: 'draft', label: 'Draft' },
                                    { value: 'ready', label: 'Ready' },
                                    { value: 'done', label: 'Done' },
                                ]}
                            />
                            <Button
                                size="sm"
                                variant="ghost"
                                aria-label="Share with user types"
                                onClick={() => setShowSharing((v) => !v)}
                                icon={<Share2 className="h-3.5 w-3.5" />}
                            >
                                Roles
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                aria-label="Edit capability"
                                onClick={() => {
                                    setTitleDraft(capability.title);
                                    setNotesDraft(capability.notes);
                                    setEditing(true);
                                }}
                                icon={<Pencil className="h-3.5 w-3.5" />}
                            />
                            <Button
                                size="sm"
                                variant="ghost"
                                aria-label="Delete capability"
                                onClick={() =>
                                    onRunMutation(() =>
                                        usecaserApi.deleteCapability(
                                            capability.id,
                                        ),
                                    )
                                }
                                icon={<Trash2 className="h-3.5 w-3.5" />}
                            />
                        </div>
                    </div>
                )}

                {showSharing ? (
                    <div className="flex flex-col gap-2 border border-hairline bg-canvas p-3">
                        <span className="text-xs font-medium uppercase tracking-wider text-muted">
                            Assigned User Types (at least 1 required)
                        </span>
                        <div className="flex flex-wrap gap-4">
                            {allRoles.map((role) => {
                                const checked = capability.userTypeIds.includes(
                                    role.id,
                                );
                                const isLast =
                                    checked &&
                                    capability.userTypeIds.length <= 1;
                                return (
                                    <Checkbox
                                        key={role.id}
                                        label={role.name}
                                        checked={checked}
                                        disabled={isLast || busy}
                                        onChange={() =>
                                            onToggleRole(capability.id, role.id)
                                        }
                                    />
                                );
                            })}
                        </div>
                    </div>
                ) : null}

                {visibleScenarios.length > 0 ? (
                    <ul className="flex flex-col gap-2">
                        {visibleScenarios.map((scenario) => (
                            <ScenarioItem
                                key={scenario.id}
                                scenario={scenario}
                                assignedRoles={assignedRoles}
                                busy={busy}
                                onRunMutation={onRunMutation}
                            />
                        ))}
                    </ul>
                ) : (
                    <p className="text-xs text-muted">
                        No "When..." scenarios yet — add happy path or edge
                        cases below.
                    </p>
                )}

                <QuickScenarioForm
                    capabilityId={capability.id}
                    assignedRoles={assignedRoles}
                    busy={busy}
                    onRunMutation={onRunMutation}
                />
            </div>
        </Card>
    );
}
