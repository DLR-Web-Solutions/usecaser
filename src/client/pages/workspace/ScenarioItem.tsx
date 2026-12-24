import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { Badge, Button, Input, Select } from '@/client/components/ui';
import { usecaserApi } from '@/client/services/usecaser.api';
import type { ScenarioDTO, UserTypeDTO } from '@/shared/schemas';

const editScenarioSchema = z.object({
    givenText: z.string().trim().max(400),
    whenText: z.string().trim().min(1, 'When trigger/condition is required'),
    thenText: z.string().trim().min(1, 'Expected result is required'),
    userTypeId: z.string(),
});

type EditScenarioValues = z.infer<typeof editScenarioSchema>;

export interface ScenarioItemProps {
    scenario: ScenarioDTO;
    assignedRoles: UserTypeDTO[];
    busy: boolean;
    onRunMutation: (action: () => Promise<string | void>) => Promise<void>;
}

export function ScenarioItem({
    scenario,
    assignedRoles,
    busy,
    onRunMutation,
}: ScenarioItemProps) {
    const [editing, setEditing] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<EditScenarioValues>({
        resolver: zodResolver(editScenarioSchema),
        defaultValues: {
            givenText: scenario.givenText,
            whenText: scenario.whenText,
            thenText: scenario.thenText,
            userTypeId: scenario.userTypeId ?? '',
        },
    });

    const onSave = async (values: EditScenarioValues) => {
        await onRunMutation(() =>
            usecaserApi.updateScenario(scenario.id, {
                givenText: values.givenText,
                whenText: values.whenText,
                thenText: values.thenText,
                userTypeId: values.userTypeId || null,
            }),
        );
        setEditing(false);
    };

    if (editing) {
        return (
            <form
                noValidate
                onSubmit={handleSubmit(onSave)}
                className="flex flex-col gap-2 border border-hairline-strong bg-canvas p-3"
            >
                <Input
                    label="Given (optional)"
                    error={errors.givenText?.message}
                    {...register('givenText')}
                />
                <Input
                    label="When"
                    error={errors.whenText?.message}
                    {...register('whenText')}
                />
                <Input
                    label="Then (expected result)"
                    error={errors.thenText?.message}
                    {...register('thenText')}
                />
                {assignedRoles.length > 1 ? (
                    <Select
                        label="Applies to"
                        options={[
                            { value: '', label: 'All assigned user types' },
                            ...assignedRoles.map((r) => ({
                                value: r.id,
                                label: `Only ${r.name}`,
                            })),
                        ]}
                        {...register('userTypeId')}
                    />
                ) : null}
                <div className="flex items-center gap-2 pt-1">
                    <Button type="submit" size="sm" loading={busy}>
                        Save Scenario
                    </Button>
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditing(false)}
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        );
    }

    const scopedRole = scenario.userTypeId
        ? assignedRoles.find((r) => r.id === scenario.userTypeId)
        : null;

    return (
        <li className="flex flex-col gap-2 border border-hairline bg-canvas p-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1 text-sm">
                {scenario.givenText ? (
                    <p className="text-xs text-muted">
                        <span className="font-semibold uppercase tracking-wider text-ink">
                            Given{' '}
                        </span>
                        {scenario.givenText}
                    </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-1.5 text-ink">
                    <Badge tone="info">When</Badge>
                    <span className="font-medium">{scenario.whenText}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-teal" />
                    <span className="text-ink">{scenario.thenText}</span>
                </div>
                {scopedRole ? (
                    <div>
                        <Badge tone="warning">Only {scopedRole.name}</Badge>
                    </div>
                ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-1">
                <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Edit scenario"
                    onClick={() => setEditing(true)}
                    icon={<Pencil className="h-3.5 w-3.5" />}
                />
                <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete scenario"
                    onClick={() =>
                        onRunMutation(() =>
                            usecaserApi.deleteScenario(scenario.id),
                        )
                    }
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                />
            </div>
        </li>
    );
}
