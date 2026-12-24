import type { ReactNode } from 'react';

export interface SectionHeaderProps {
    microLabel?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}

export function SectionHeader({
    microLabel,
    title,
    description,
    actions,
}: SectionHeaderProps) {
    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-0.5">
                {microLabel ? (
                    <span className="text-xs font-medium uppercase tracking-widest text-muted">
                        {microLabel}
                    </span>
                ) : null}
                <h2 className="font-display text-lg font-bold tracking-tight text-ink">
                    {title}
                </h2>
                {description ? (
                    <p className="text-sm text-muted">{description}</p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </div>
    );
}
