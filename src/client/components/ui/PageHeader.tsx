import type { ReactNode } from 'react';

export interface PageHeaderProps {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}

export function PageHeader({
    eyebrow,
    title,
    description,
    actions,
}: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1">
                {eyebrow ? (
                    <span className="text-xs font-medium uppercase tracking-widest text-teal">
                        {eyebrow}
                    </span>
                ) : null}
                <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
                    {title}
                </h1>
                {description ? (
                    <p className="max-w-2xl text-sm text-muted">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </header>
    );
}
