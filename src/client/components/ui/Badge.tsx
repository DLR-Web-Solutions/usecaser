import type { HTMLAttributes, ReactNode } from 'react';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: Tone;
    children: ReactNode;
}

const toneClasses: Record<Tone, string> = {
    neutral:
        'bg-tone-neutral-bg text-tone-neutral-text border-tone-neutral-border',
    info: 'bg-tone-info-bg text-tone-info-text border-tone-info-border',
    success:
        'bg-tone-success-bg text-tone-success-text border-tone-success-border',
    warning:
        'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border',
    danger: 'bg-tone-danger-bg text-tone-danger-text border-tone-danger-border',
};

export function Badge({
    tone = 'neutral',
    children,
    className = '',
    ...rest
}: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider ${toneClasses[tone]} ${className}`.trim()}
            {...rest}
        >
            {children}
        </span>
    );
}
