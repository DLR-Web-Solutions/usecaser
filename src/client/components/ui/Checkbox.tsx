import { forwardRef, useId, type InputHTMLAttributes } from 'react';

export interface CheckboxProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type'
> {
    label?: string;
    description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
    function Checkbox(
        { label, description, id, className = '', ...rest },
        ref,
    ) {
        const autoId = useId();
        const checkboxId = id ?? autoId;

        return (
            <label
                htmlFor={checkboxId}
                className={`inline-flex items-start gap-2.5 cursor-pointer select-none ${rest.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <input
                    ref={ref}
                    id={checkboxId}
                    type="checkbox"
                    className={`mt-0.5 h-4 w-4 rounded-none border border-hairline-strong accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`.trim()}
                    {...rest}
                />
                {label || description ? (
                    <span className="flex flex-col">
                        {label ? (
                            <span className="text-sm font-medium text-ink">
                                {label}
                            </span>
                        ) : null}
                        {description ? (
                            <span className="text-xs text-muted">
                                {description}
                            </span>
                        ) : null}
                    </span>
                ) : null}
            </label>
        );
    },
);
