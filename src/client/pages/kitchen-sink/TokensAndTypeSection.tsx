import { Card, SectionHeader } from '@/client/components/ui';

interface SwatchItem {
    token: string;
    label: string;
    swatchClass: string;
}

const swatches: SwatchItem[] = [
    {
        token: '--color-navy',
        label: 'Navy (Ink / Dark)',
        swatchClass: 'bg-navy',
    },
    {
        token: '--color-navy-raised',
        label: 'Navy Raised',
        swatchClass: 'bg-navy-raised',
    },
    {
        token: '--color-canvas',
        label: 'Canvas Ground',
        swatchClass: 'bg-canvas',
    },
    {
        token: '--color-surface',
        label: 'Card Surface',
        swatchClass: 'bg-surface',
    },
    {
        token: '--color-accent',
        label: 'Primary Accent',
        swatchClass: 'bg-accent',
    },
    { token: '--color-teal', label: 'Brand Teal', swatchClass: 'bg-teal' },
    { token: '--color-mint', label: 'Brand Mint', swatchClass: 'bg-mint' },
    { token: '--color-danger', label: 'Danger', swatchClass: 'bg-danger' },
];

export function TokensAndTypeSection() {
    return (
        <div className="flex flex-col gap-6">
            <Card>
                <div className="flex flex-col gap-4">
                    <SectionHeader
                        microLabel="01 · Theme Tokens"
                        title="Palette & Architectural Surfaces"
                        description="Swatches render semantic CSS variables from src/client/styles/theme.css."
                    />
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {swatches.map((item) => (
                            <div
                                key={item.token}
                                className="flex flex-col border border-hairline bg-surface"
                            >
                                <div
                                    className={`h-14 border-b border-hairline ${item.swatchClass}`}
                                />
                                <div className="p-2.5">
                                    <p className="text-xs font-semibold text-ink">
                                        {item.label}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {item.token}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>

            <Card>
                <div className="flex flex-col gap-4">
                    <SectionHeader
                        microLabel="02 · Typography"
                        title="Display & Body Scale"
                        description="Archivo for display headers; Inter for controls, specs, and tables."
                    />
                    <div className="flex flex-col gap-3 border-t border-hairline pt-3">
                        <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                            Display Heading · Archivo 800
                        </p>
                        <p className="font-display text-lg font-bold text-ink">
                            Section Heading · Archivo 700
                        </p>
                        <p className="font-body text-base text-ink">
                            Body Copy · Inter 400 — When the user triggers a
                            valid action, the system persists and renders clean
                            Markdown.
                        </p>
                        <p className="text-xs font-medium uppercase tracking-widest text-teal">
                            Micro-Label · Uppercase Tracked
                        </p>
                        <p className="text-xs text-muted">
                            Helper text / muted secondary metadata
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}
