import type { ReactNode } from 'react';
import type { Tone } from './Badge';

export interface AlertProps {
    tone?: Tone;
    title?: string;
    children: ReactNode;
    onDismiss?: () => void;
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

export function Alert({
    tone = 'info',
    title,
    children,
    onDismiss,
}: AlertProps) {
    const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';

    return (
        <div
            role={role}
            aria-live="polite"
            className={`flex items-start justify-between gap-3 border px-3.5 py-2.5 text-sm ${toneClasses[tone]}`}
        >
            <div className="flex flex-col gap-0.5">
                {title ? <span className="font-semibold">{title}</span> : null}
                <div>{children}</div>
            </div>
            {onDismiss ? (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss notification"
                    className="shrink-0 text-xs font-medium underline underline-offset-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
                >
                    Close
                </button>
            ) : null}
        </div>
    );
}
