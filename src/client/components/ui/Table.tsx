import type {
    HTMLAttributes,
    ReactNode,
    TdHTMLAttributes,
    ThHTMLAttributes,
} from 'react';

export function Table({
    children,
    className = '',
    ...rest
}: HTMLAttributes<HTMLTableElement>) {
    return (
        <div className="w-full overflow-x-auto border border-hairline bg-surface shadow-card">
            <table
                className={`w-full border-collapse text-left text-sm ${className}`.trim()}
                {...rest}
            >
                {children}
            </table>
        </div>
    );
}

export function TableHead({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <thead className={`bg-navy text-on-dark ${className}`.trim()}>
            {children}
        </thead>
    );
}

export function TableHeaderCell({
    children,
    className = '',
    ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            scope="col"
            className={`border-b border-hairline-dark px-3 py-2.5 text-xs font-semibold uppercase tracking-wider ${className}`.trim()}
            {...rest}
        >
            {children}
        </th>
    );
}

export function TableRow({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <tr
            className={`border-b border-hairline last:border-b-0 hover:bg-canvas ${className}`.trim()}
        >
            {children}
        </tr>
    );
}

export function TableCell({
    children,
    className = '',
    ...rest
}: TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td
            className={`px-3 py-2.5 align-middle text-sm text-ink ${className}`.trim()}
            {...rest}
        >
            {children}
        </td>
    );
}
