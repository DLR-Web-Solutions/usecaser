import type { ReactNode } from 'react';

export interface StatProps {
    label: string;
    value: string | number;
    hint?: string;
    icon?: ReactNode;
}

export function Stat({ label, value, hint, icon }: StatProps) {
    return (
        <div className="flex flex-col gap-1 border border-hairline bg-surface p-3.5 shadow-card">
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    {label}
                </span>
                {icon ? <span className="text-teal">{icon}</span> : null}
            </div>
            <span className="font-display text-2xl font-extrabold text-ink">
                {value}
            </span>
            {hint ? <span className="text-xs text-muted">{hint}</span> : null}
        </div>
    );
}
