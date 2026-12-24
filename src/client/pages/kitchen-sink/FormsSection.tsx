import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    Alert,
    Button,
    Card,
    Checkbox,
    Input,
    SectionHeader,
    Select,
    Textarea,
} from '@/client/components/ui';

const demoSchema = z.object({
    actor: z.string().trim().min(1, 'User type is required'),
    action: z.string().trim().min(3, 'Enter at least 3 characters'),
    status: z.enum(['draft', 'ready', 'done']),
    shared: z.boolean(),
});

type DemoFormValues = z.infer<typeof demoSchema>;

function FormDemo() {
    const [submitted, setSubmitted] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<DemoFormValues>({
        resolver: zodResolver(demoSchema),
        defaultValues: {
            actor: '',
            action: '',
            status: 'draft',
            shared: true,
        },
    });

    const onSubmit = (data: DemoFormValues) => {
        setSubmitted(`${data.actor}: ${data.action} (${data.status})`);
    };

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-3"
        >
            <Input
                label="User Type"
                placeholder="e.g., Landlord"
                helperText="Who performs this action?"
                error={errors.actor?.message}
                {...register('actor')}
            />
            <Textarea
                label="Capability"
                placeholder="e.g., Export monthly rent ledger"
                error={errors.action?.message}
                {...register('action')}
            />
            <Select
                label="Status"
                options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'ready', label: 'Ready' },
                    { value: 'done', label: 'Done' },
                ]}
                error={errors.status?.message}
                {...register('status')}
            />
            <Input
                label="Disabled Field"
                value="Read-only value"
                disabled
                readOnly
            />
            <Checkbox
                label="Share across other user types"
                description="Makes this capability visible in the Role × Capability matrix."
                {...register('shared')}
            />
            <div className="pt-1">
                <Button type="submit">Validate With Zod</Button>
            </div>
            {submitted ? (
                <Alert tone="success" onDismiss={() => setSubmitted(null)}>
                    Validated: {submitted}
                </Alert>
            ) : null}
        </form>
    );
}

export function FormsSection() {
    return (
        <Card>
            <div className="flex flex-col gap-4">
                <SectionHeader
                    microLabel="04 · Forms & Validation"
                    title="Inputs, Select, Textarea & Checkbox"
                    description="Uses noValidate + react-hook-form + Zod with accessible error descriptions."
                />
                <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
                    <div className="border border-hairline bg-canvas p-4">
                        <FormDemo />
                    </div>
                    <div className="w-full max-w-[390px] border border-hairline-strong bg-canvas p-4">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-teal">
                            ~390px Mobile Preview
                        </p>
                        <FormDemo />
                    </div>
                </div>
            </div>
        </Card>
    );
}
