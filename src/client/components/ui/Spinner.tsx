import type { HTMLAttributes } from 'react';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
    size?: 'sm' | 'md' | 'lg';
    label?: string;
}

const sizeClasses: Record<NonNullable<SpinnerProps['size']>, string> = {
    sm: 'h-3.5 w-3.5 border-2',
    md: 'h-5 w-5 border-2',
    lg: 'h-7 w-7 border-[3px]',
};

export function Spinner({
    size = 'md',
    label = 'Loading',
    className = '',
    ...rest
}: SpinnerProps) {
    return (
        <span
            role="status"
            aria-label={label}
            className={`inline-block animate-spin rounded-full border-current border-t-transparent ${sizeClasses[size]} ${className}`.trim()}
            {...rest}
        />
    );
}
