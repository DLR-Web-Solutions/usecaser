import {
    forwardRef,
    useId,
    type ReactNode,
    type SelectHTMLAttributes,
} from 'react';

export interface SelectOption {
    value: string;
    label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    helperText?: string;
    error?: string;
    options?: SelectOption[];
    children?: ReactNode;
}

function renderOptions(options?: SelectOption[], children?: ReactNode) {
    if (!options) {
        return children;
    }
    return options.map((opt) => (
        <option key={opt.value} value={opt.value}>
            {opt.label}
        </option>
    ));
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    function Select(
        {
            label,
            helperText,
            error,
            options,
            children,
            id,
            className = '',
            ...rest
        },
        ref,
    ) {
        const autoId = useId();
        const selectId = id ?? autoId;
        const helperId = helperText ? `${selectId}-helper` : undefined;
        const errorId = error ? `${selectId}-error` : undefined;
        const describedBy =
            [errorId, helperId].filter(Boolean).join(' ') || undefined;

        return (
            <div className="flex flex-col gap-1.5">
                {label ? (
                    <label
                        htmlFor={selectId}
                        className="text-xs font-medium uppercase tracking-wider text-ink"
                    >
                        {label}
                    </label>
                ) : null}
                <select
                    ref={ref}
                    id={selectId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    className={`w-full rounded-none border bg-surface px-3 py-2 text-sm text-ink focus:outline-2 focus:outline-offset-0 focus:outline-accent disabled:bg-surface-subtle disabled:text-muted disabled:cursor-not-allowed ${error ? 'border-danger' : 'border-hairline-strong'} ${className}`.trim()}
                    {...rest}
                >
                    {renderOptions(options, children)}
                </select>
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
