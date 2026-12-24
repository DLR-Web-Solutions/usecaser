import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface SheetProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
}

export function Sheet({
    open,
    onClose,
    title,
    description,
    children,
}: SheetProps) {
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-50 flex justify-end bg-navy/60"
            onClick={onClose}
        >
            <div
                onClick={(event) => event.stopPropagation()}
                className="flex h-full w-full max-w-xl flex-col border-l border-hairline bg-surface shadow-drawer"
            >
                <div className="flex items-start justify-between gap-3 border-b border-hairline bg-navy px-5 py-4 text-on-dark">
                    <div className="flex flex-col gap-0.5">
                        <h2 className="font-display text-lg font-bold uppercase tracking-tight">
                            {title}
                        </h2>
                        {description ? (
                            <p className="text-xs text-on-dark-muted">
                                {description}
                            </p>
                        ) : null}
                    </div>
                    <Button
                        variant="dark-ghost"
                        size="sm"
                        aria-label="Close panel"
                        onClick={onClose}
                        icon={<X className="h-4 w-4" />}
                    >
                        Close
                    </Button>
                </div>
                <div className="flex-1 overflow-y-auto p-5">{children}</div>
            </div>
        </div>
    );
}
