import { Plus, Trash2 } from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    SectionHeader,
    type Tone,
} from '@/client/components/ui';

const tones: Tone[] = ['neutral', 'info', 'success', 'warning', 'danger'];

function ControlsSample() {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" icon={<Plus className="h-4 w-4" />}>
                    Primary
                </Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" icon={<Trash2 className="h-4 w-4" />}>
                    Danger
                </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading>Saving</Button>
                <Button disabled>Disabled</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
                {tones.map((tone) => (
                    <Badge key={tone} tone={tone}>
                        {tone}
                    </Badge>
                ))}
            </div>
        </div>
    );
}

export function ActionsAndBadgesSection() {
    return (
        <Card>
            <div className="flex flex-col gap-4">
                <SectionHeader
                    microLabel="03 · Actions & Domain Badges"
                    title="Buttons & Closed Tone Pills"
                    description="Desktop full-width next to ~390px mobile viewport check."
                />
                <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
                    <div className="border border-hairline bg-canvas p-4">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted">
                            Full-width container
                        </p>
                        <ControlsSample />
                    </div>
                    <div className="w-full max-w-[390px] border border-hairline-strong bg-canvas p-4">
                        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-teal">
                            ~390px Mobile Preview
                        </p>
                        <ControlsSample />
                    </div>
                </div>
            </div>
        </Card>
    );
}
