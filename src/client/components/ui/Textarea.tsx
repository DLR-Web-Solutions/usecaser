import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    helperText?: string;
    error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    function Textarea(
        { label, helperText, error, id, rows = 3, className = '', ...rest },
        ref,
    ) {
        const autoId = useId();
        const inputId = id ?? autoId;
        const helperId = helperText ? `${inputId}-helper` : undefined;
        const errorId = error ? `${inputId}-error` : undefined;
        const describedBy =
            [errorId, helperId].filter(Boolean).join(' ') || undefined;

        return (
            <div className="flex flex-col gap-1.5">
                {label ? (
                    <label
                        htmlFor={inputId}
                        className="text-xs font-medium uppercase tracking-wider text-ink"
                    >
                        {label}
                    </label>
                ) : null}
                <textarea
                    ref={ref}
                    id={inputId}
                    rows={rows}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    className={`w-full rounded-none border bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-offset-0 focus:outline-accent disabled:bg-surface-subtle disabled:text-muted disabled:cursor-not-allowed ${error ? 'border-danger' : 'border-hairline-strong'} ${className}`.trim()}
                    {...rest}
                />
                {error ? (
                    <p id={errorId} className="text-xs text-tone-danger-text">
                        {error}
                    </p>
                ) : null}
                {helperText && !error ? (
                    <p id={helperId} className="text-xs text-muted">
                        {helperText}
                    </p>
                ) : null}
            </div>
        );
    },
);
