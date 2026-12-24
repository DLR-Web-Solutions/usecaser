import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { z } from 'zod';
import {
    Button,
    Card,
    Checkbox,
    Input,
    SectionHeader,
    Select,
    Textarea,
} from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import { capabilityStatusSchema, type UserTypeDTO } from '@/shared/schemas';

const quickCapabilitySchema = z.object({
    title: z.string().trim().min(1, 'Describe what this user type can do'),
    notes: z.string().trim().max(2000),
    status: capabilityStatusSchema,
});

type QuickCapabilityValues = z.infer<typeof quickCapabilitySchema>;

export interface QuickCapabilityFormProps {
    projectId: string;
    activeRole: UserTypeDTO;
    allRoles: UserTypeDTO[];
    busy: boolean;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function QuickCapabilityForm({
    projectId,
    activeRole,
    allRoles,
    busy,
    onRunMutation,
}: QuickCapabilityFormProps) {
    const [extraRoleIds, setExtraRoleIds] = useState<string[]>([]);
    const [showDetails, setShowDetails] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<QuickCapabilityValues>({
        resolver: zodResolver(quickCapabilitySchema),
        defaultValues: { title: '', notes: '', status: 'draft' },
    });

    useEffect(() => {
        setExtraRoleIds([]);
    }, [activeRole.id]);

    const otherRoles = allRoles.filter((r) => r.id !== activeRole.id);

    const toggleExtraRole = (roleId: string) => {
        setExtraRoleIds((prev) =>
            prev.includes(roleId)
                ? prev.filter((id) => id !== roleId)
                : [...prev, roleId],
        );
    };

    const onSubmit = async (values: QuickCapabilityValues) => {
        await onRunMutation(() =>
            usecaserApi.createCapability(projectId, {
                title: values.title,
                notes: values.notes,
                status: values.status,
                userTypeIds: [activeRole.id, ...extraRoleIds],
            }),
        );
        reset();
        setExtraRoleIds([]);
        setShowDetails(false);
    };

    return (
        <Card>
            <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-3"
            >
                <SectionHeader
                    microLabel={`Step 2 · ${activeRole.name}`}
                    title={`What can ${activeRole.name} do?`}
                    actions={
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setShowDetails((v) => !v)}
                        >
                            {showDetails ? 'Hide options' : 'Notes & Share'}
                        </Button>
                    }
                />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <div className="flex-1">
                        <Input
                            placeholder={`e.g., ${activeRole.name} submits a support ticket`}
                            aria-label="Capability title"
                            error={errors.title?.message}
                            {...register('title')}
                        />
                    </div>
                    <div className="sm:w-36">
                        <Select
                            aria-label="Capability status"
                            options={[
                                { value: 'draft', label: 'Draft' },
                                { value: 'ready', label: 'Ready' },
                                { value: 'done', label: 'Done' },
                            ]}
                            {...register('status')}
                        />
                    </div>
                    <Button
                        type="submit"
                        loading={busy}
                        icon={<Plus className="h-4 w-4" />}
                    >
                        Add
                    </Button>
                </div>

                {showDetails ? (
                    <div className="flex flex-col gap-3 border-t border-hairline pt-3">
                        <Textarea
                            label="Notes (optional)"
                            placeholder="Constraints, permissions, or edge notes"
                            rows={2}
                            error={errors.notes?.message}
                            {...register('notes')}
                        />
                        {otherRoles.length > 0 ? (
                            <div className="flex flex-col gap-1.5">
                                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                                    Also share this capability with:
                                </span>
                                <div className="flex flex-wrap gap-4">
                                    {otherRoles.map((role) => (
                                        <Checkbox
                                            key={role.id}
                                            label={role.name}
                                            checked={extraRoleIds.includes(
                                                role.id,
                                            )}
                                            onChange={() =>
                                                toggleExtraRole(role.id)
                                            }
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>
                ) : null}
            </form>
        </Card>
    );
}
