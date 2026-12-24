import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

export type ButtonVariant =
    'primary' | 'secondary' | 'ghost' | 'dark-ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    icon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'bg-accent text-on-dark border border-accent hover:bg-accent-hover hover:border-accent-hover',
    secondary:
        'bg-surface text-ink border border-hairline-strong hover:bg-surface-subtle',
    ghost: 'bg-transparent text-ink border border-transparent hover:bg-surface-subtle hover:border-hairline',
    'dark-ghost':
        'bg-transparent text-on-dark border border-transparent hover:bg-navy-raised hover:border-hairline-dark',
    danger: 'bg-danger text-on-dark border border-danger hover:bg-danger-hover hover:border-danger-hover',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-2.5 py-1.5 text-xs min-h-8',
    md: 'px-4 py-2 text-sm min-h-9',
    lg: 'px-5 py-2.5 text-base min-h-11',
};

export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    icon,
    type = 'button',
    children,
    className = '',
    ...rest
}: ButtonProps) {
    const isDisabled = disabled || loading;

    return (
        <button
            type={type}
            disabled={isDisabled}
            aria-busy={loading || undefined}
            className={`inline-flex items-center justify-center gap-2 rounded-none font-body font-medium tracking-tight transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim()}
            {...rest}
        >
            {loading ? <Spinner size="sm" label="Working" /> : icon}
            {children}
        </button>
    );
}
