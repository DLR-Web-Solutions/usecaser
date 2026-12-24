import type { HTMLAttributes } from 'react';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'line' | 'card' | 'pill';
}

const variantClasses: Record<NonNullable<SkeletonProps['variant']>, string> = {
    line: 'h-4 w-full rounded-none',
    card: 'h-24 w-full rounded-none',
    pill: 'h-6 w-20 rounded-full',
};

export function Skeleton({
    variant = 'line',
    className = '',
    ...rest
}: SkeletonProps) {
    return (
        <div
            aria-hidden="true"
            className={`animate-pulse bg-surface-subtle border border-hairline ${variantClasses[variant]} ${className}`.trim()}
            {...rest}
        />
    );
}
