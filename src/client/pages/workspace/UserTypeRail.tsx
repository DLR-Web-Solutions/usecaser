import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2, User } from 'lucide-react';
import { z } from 'zod';
import {
    Badge,
    Button,
    Card,
    Input,
    SectionHeader,
} from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import { createUserTypeSchema, type UserTypeDTO } from '@/shared/schemas';

type RoleFormValues = z.infer<typeof createUserTypeSchema>;

export interface UserTypeRailProps {
    projectId: string;
    userTypes: UserTypeDTO[];
    activeRoleId: string;
    capabilityCounts: Map<string, number>;
    busy: boolean;
    onSelectRole: (roleId: string) => void;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function UserTypeRail({
    projectId,
    userTypes,
    activeRoleId,
    capabilityCounts,
    busy,
    onSelectRole,
    onRunMutation,
}: UserTypeRailProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editDesc, setEditDesc] = useState('');

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<RoleFormValues>({
        resolver: zodResolver(createUserTypeSchema),
        defaultValues: { name: '', description: '' },
    });

    const onAddRole = async (values: RoleFormValues) => {
        await onRunMutation(() =>
            usecaserApi.createUserType(projectId, values),
        );
        reset();
    };

    const startEdit = (role: UserTypeDTO) => {
        setEditingId(role.id);
        setEditName(role.name);
        setEditDesc(role.description);
    };

    const saveEdit = async (roleId: string) => {
        const trimmed = editName.trim();
        if (!trimmed) return;
        await onRunMutation(() =>
            usecaserApi.updateUserType(roleId, {
                name: trimmed,
                description: editDesc.trim(),
            }),
        );
        setEditingId(null);
    };

    return (
        <aside className="flex flex-col gap-4">
            <Card>
                <div className="flex flex-col gap-3">
                    <SectionHeader
                        microLabel="Step 1"
                        title="User Types"
                        description="Who uses this system?"
                    />
                    <form
                        noValidate
                        onSubmit={handleSubmit(onAddRole)}
                        className="flex flex-col gap-2 border-t border-hairline pt-3"
                    >
                        <Input
                            placeholder="e.g., Landlord, Customer, Admin"
                            aria-label="New user type name"
                            error={errors.name?.message}
                            {...register('name')}
                        />
                        <Input
                            placeholder="Optional role summary"
                            aria-label="New user type description"
                            error={errors.description?.message}
                            {...register('description')}
                        />
                        <Button
                            type="submit"
                            size="sm"
                            loading={busy}
                            icon={<Plus className="h-4 w-4" />}
                        >
                            Add User Type
                        </Button>
                    </form>
                </div>
            </Card>

            <div className="flex flex-col gap-2">
                {userTypes.map((role) => {
                    const active = role.id === activeRoleId;
                    const count = capabilityCounts.get(role.id) ?? 0;

                    if (editingId === role.id) {
                        return (
                            <Card key={role.id} padding="sm">
                                <div className="flex flex-col gap-2">
                                    <Input
                                        aria-label="Edit user type name"
                                        value={editName}
                                        onChange={(e) =>
                                            setEditName(e.target.value)
                                        }
                                    />
                                    <Input
                                        aria-label="Edit user type description"
                                        placeholder="Role description"
                                        value={editDesc}
                                        onChange={(e) =>
                                            setEditDesc(e.target.value)
                                        }
                                    />
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            loading={busy}
                                            onClick={() => saveEdit(role.id)}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => setEditingId(null)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        );
                    }

                    return (
                        <div
                            key={role.id}
                            className={`flex items-start justify-between gap-2 border p-3 transition-colors ${active ? 'border-accent bg-navy text-on-dark' : 'border-hairline bg-surface text-ink hover:bg-canvas'}`}
                        >
                            <button
                                type="button"
                                onClick={() => onSelectRole(role.id)}
                                className="flex flex-1 flex-col items-start gap-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
                            >
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 shrink-0 text-teal" />
                                    <span className="font-display text-sm font-bold">
                                        {role.name}
                                    </span>
                                </div>
                                {role.description ? (
                                    <span
                                        className={`text-xs ${active ? 'text-on-dark-muted' : 'text-muted'}`}
                                    >
                                        {role.description}
                                    </span>
                                ) : null}
                            </button>
                            <div className="flex items-center gap-1">
                                <Badge tone={active ? 'info' : 'neutral'}>
                                    {count}
                                </Badge>
                                <Button
                                    size="sm"
                                    variant={active ? 'dark-ghost' : 'ghost'}
                                    aria-label={`Edit ${role.name}`}
                                    onClick={() => startEdit(role)}
                                    icon={<Pencil className="h-3.5 w-3.5" />}
                                />
                                <Button
                                    size="sm"
                                    variant={active ? 'dark-ghost' : 'ghost'}
                                    aria-label={`Delete ${role.name}`}
                                    onClick={() =>
                                        onRunMutation(() =>
                                            usecaserApi.deleteUserType(role.id),
                                        )
                                    }
                                    icon={<Trash2 className="h-3.5 w-3.5" />}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </aside>
    );
}
