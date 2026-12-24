import type { ReactNode } from 'react';

export interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
}

export function EmptyState({
    icon,
    title,
    description,
    action,
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-hairline-strong bg-surface p-8 text-center">
            {icon ? <div className="text-muted">{icon}</div> : null}
            <div className="flex flex-col gap-1">
                <h3 className="font-display text-base font-bold text-ink">
                    {title}
                </h3>
                <p className="max-w-md text-sm text-muted">{description}</p>
            </div>
            {action ? <div className="mt-1">{action}</div> : null}
        </div>
    );
}
