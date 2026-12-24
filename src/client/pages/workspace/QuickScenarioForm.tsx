import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { z } from 'zod';
import { Button, Input, Select } from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import type { UserTypeDTO } from '@/shared/schemas';

const newScenarioSchema = z.object({
    givenText: z.string().trim().max(400),
    whenText: z.string().trim().min(1, 'When condition/action is required'),
    thenText: z.string().trim().min(1, 'Expected result is required'),
    userTypeId: z.string(),
});

type NewScenarioValues = z.infer<typeof newScenarioSchema>;

export interface QuickScenarioFormProps {
    capabilityId: string;
    assignedRoles: UserTypeDTO[];
    busy: boolean;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function QuickScenarioForm({
    capabilityId,
    assignedRoles,
    busy,
    onRunMutation,
}: QuickScenarioFormProps) {
    const [showGiven, setShowGiven] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<NewScenarioValues>({
        resolver: zodResolver(newScenarioSchema),
        defaultValues: {
            givenText: '',
            whenText: '',
            thenText: '',
            userTypeId: '',
        },
    });

    const onSubmit = async (values: NewScenarioValues) => {
        await onRunMutation(() =>
            usecaserApi.createScenario(capabilityId, {
                givenText: values.givenText,
                whenText: values.whenText,
                thenText: values.thenText,
                userTypeId: values.userTypeId || null,
            }),
        );
        reset();
    };

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2 border-t border-hairline pt-3"
        >
            <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Add "When..." Scenario
                </span>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowGiven((v) => !v)}
                >
                    {showGiven ? 'Hide Given' : '+ Given precondition'}
                </Button>
            </div>

            {showGiven ? (
                <Input
                    label="Given (optional precondition)"
                    placeholder="e.g., Account is verified and balance is positive"
                    error={errors.givenText?.message}
                    {...register('givenText')}
                />
            ) : null}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                    label="When"
                    placeholder="e.g., User clicks Submit without required file"
                    error={errors.whenText?.message}
                    {...register('whenText')}
                />
                <Input
                    label="Then (expected result)"
                    placeholder="e.g., Inline error appears and form stays open"
                    error={errors.thenText?.message}
                    {...register('thenText')}
                />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-2">
                {assignedRoles.length > 1 ? (
                    <div className="min-w-48">
                        <Select
                            label="Applies to"
                            options={[
                                { value: '', label: 'All assigned roles' },
                                ...assignedRoles.map((r) => ({
                                    value: r.id,
                                    label: `Only ${r.name}`,
                                })),
                            ]}
                            {...register('userTypeId')}
                        />
                    </div>
                ) : (
                    <span />
                )}
                <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    loading={busy}
                    icon={<Plus className="h-4 w-4" />}
                >
                    Add Scenario
                </Button>
            </div>
        </form>
    );
}
