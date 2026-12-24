import type { HTMLAttributes, ReactNode } from 'react';

export type CardTone = 'surface' | 'subtle' | 'dark';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    tone?: CardTone;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    children: ReactNode;
}

const toneClasses: Record<CardTone, string> = {
    surface: 'bg-surface text-ink border border-hairline shadow-card',
    subtle: 'bg-surface-subtle text-ink border border-hairline',
    dark: 'bg-navy text-on-dark border border-hairline-dark',
};

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4 sm:p-5',
    lg: 'p-5 sm:p-6',
};

export function Card({
    tone = 'surface',
    padding = 'md',
    children,
    className = '',
    ...rest
}: CardProps) {
    return (
        <div
            className={`rounded-none ${toneClasses[tone]} ${paddingClasses[padding]} ${className}`.trim()}
            {...rest}
        >
            {children}
        </div>
    );
}
