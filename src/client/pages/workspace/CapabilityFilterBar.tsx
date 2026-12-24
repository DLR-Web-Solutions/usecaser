import { Input, Select } from '@/client/components/ui';
import type { CapabilityStatus } from '@/shared/schemas';

export interface CapabilityFilterBarProps {
    searchPlaceholder: string;
    search: string;
    status: 'all' | CapabilityStatus;
    sortBy: 'order' | 'title' | 'status';
    onSearchChange: (value: string) => void;
    onStatusChange: (value: 'all' | CapabilityStatus) => void;
    onSortChange: (value: 'order' | 'title' | 'status') => void;
}

export function CapabilityFilterBar({
    searchPlaceholder,
    search,
    status,
    sortBy,
    onSearchChange,
    onStatusChange,
    onSortChange,
}: CapabilityFilterBarProps) {
    return (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Input
                placeholder={searchPlaceholder}
                aria-label="Search capabilities"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
            />
            <Select
                aria-label="Filter capabilities by status"
                value={status}
                onChange={(e) =>
                    onStatusChange(e.target.value as 'all' | CapabilityStatus)
                }
                options={[
                    { value: 'all', label: 'All statuses' },
                    { value: 'draft', label: 'Draft' },
                    { value: 'ready', label: 'Ready' },
                    { value: 'done', label: 'Done' },
                ]}
            />
            <Select
                aria-label="Sort capabilities"
                value={sortBy}
                onChange={(e) =>
                    onSortChange(e.target.value as 'order' | 'title' | 'status')
                }
                options={[
                    { value: 'order', label: 'Sort: Created order' },
                    { value: 'title', label: 'Sort: A → Z' },
                    { value: 'status', label: 'Sort: Status' },
                ]}
            />
        </div>
    );
}
