import type { ReactNode } from 'react';

export interface TabItem<T extends string = string> {
    id: T;
    label: string;
    badge?: string | number;
    icon?: ReactNode;
}

export interface TabsProps<T extends string = string> {
    items: TabItem<T>[];
    value: T;
    onChange: (value: T) => void;
    variant?: 'pill' | 'underline';
    ariaLabel?: string;
}

function getTabButtonClass(variant: 'pill' | 'underline', active: boolean) {
    if (variant === 'pill') {
        if (active) {
            return 'bg-navy text-on-dark rounded-full px-3.5 py-1.5 text-xs font-medium';
        }
        return 'text-muted hover:text-ink rounded-full px-3.5 py-1.5 text-xs font-medium';
    }
    if (active) {
        return 'border-b-2 border-accent text-ink px-3.5 py-2 text-sm font-semibold -mb-px';
    }
    return 'border-b-2 border-transparent text-muted hover:text-ink px-3.5 py-2 text-sm font-medium -mb-px';
}

export function Tabs<T extends string = string>({
    items,
    value,
    onChange,
    variant = 'underline',
    ariaLabel = 'View navigation',
}: TabsProps<T>) {
    const containerClass =
        variant === 'pill'
            ? 'inline-flex flex-wrap items-center gap-1 rounded-full bg-surface-subtle p-1 border border-hairline'
            : 'flex flex-wrap items-center gap-1 border-b border-hairline';

    return (
        <div role="tablist" aria-label={ariaLabel} className={containerClass}>
            {items.map((item) => {
                const active = item.id === value;
                const itemClass = getTabButtonClass(variant, active);

                return (
                    <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(item.id)}
                        className={`inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${itemClass}`}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                        {item.badge !== undefined ? (
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-xs ${active && variant === 'pill' ? 'bg-navy-raised text-on-dark' : 'bg-surface-subtle text-ink'}`}
                            >
                                {item.badge}
                            </span>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
}
