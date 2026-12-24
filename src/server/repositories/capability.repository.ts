import type { Database } from 'bun:sqlite';
import type { CapabilityDTO, CapabilityStatus } from '@/shared/schemas';

interface CapabilityRow {
    id: string;
    project_id: string;
    title: string;
    notes: string;
    status: CapabilityStatus;
    sort_order: number;
}

export class CapabilityRepository {
    constructor(private readonly db: Database) {}

    listByProject(projectId: string): Omit<CapabilityDTO, 'scenarios'>[] {
        const rows = this.db
            .query<CapabilityRow, [string]>(
                'SELECT id, project_id, title, notes, status, sort_order FROM capabilities WHERE project_id = ? ORDER BY sort_order ASC, created_at ASC',
            )
            .all(projectId);

        const linkRows = this.db
            .query<{ capability_id: string; user_type_id: string }, [string]>(
                `SELECT cut.capability_id, cut.user_type_id
                 FROM capability_user_types cut
                 INNER JOIN capabilities c ON c.id = cut.capability_id
                 WHERE c.project_id = ?`,
            )
            .all(projectId);

        const linksByCap = new Map<string, string[]>();
        for (const link of linkRows) {
            const list = linksByCap.get(link.capability_id) ?? [];
            list.push(link.user_type_id);
            linksByCap.set(link.capability_id, list);
        }

        return rows.map((row) => ({
            id: row.id,
            projectId: row.project_id,
            title: row.title,
            notes: row.notes,
            status: row.status,
            sortOrder: row.sort_order,
            userTypeIds: linksByCap.get(row.id) ?? [],
        }));
    }

    findById(id: string): Omit<CapabilityDTO, 'scenarios'> | null {
        const row = this.db
            .query<CapabilityRow, [string]>(
                'SELECT id, project_id, title, notes, status, sort_order FROM capabilities WHERE id = ?',
            )
            .get(id);
        if (!row) return null;
        const userTypeIds = this.db
            .query<{ user_type_id: string }, [string]>(
                'SELECT user_type_id FROM capability_user_types WHERE capability_id = ?',
            )
            .all(id)
            .map((r) => r.user_type_id);

        return {
            id: row.id,
            projectId: row.project_id,
            title: row.title,
            notes: row.notes,
            status: row.status,
            sortOrder: row.sort_order,
            userTypeIds,
        };
    }

    nextSortOrder(projectId: string): number {
        const row = this.db
            .query<{ max_order: number | null }, [string]>(
                'SELECT MAX(sort_order) AS max_order FROM capabilities WHERE project_id = ?',
            )
            .get(projectId);
        return (row?.max_order ?? -1) + 1;
    }

    insert(input: {
        id: string;
        projectId: string;
        title: string;
        notes: string;
        status: CapabilityStatus;
        sortOrder: number;
        userTypeIds: string[];
        now: string;
    }): Omit<CapabilityDTO, 'scenarios'> {
        this.db
            .query(
                'INSERT INTO capabilities (id, project_id, title, notes, status, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            )
            .run(
                input.id,
                input.projectId,
                input.title,
                input.notes,
                input.status,
                input.sortOrder,
                input.now,
            );
        this.replaceUserTypeLinks(input.id, input.userTypeIds);
        return {
            id: input.id,
            projectId: input.projectId,
            title: input.title,
            notes: input.notes,
            status: input.status,
            sortOrder: input.sortOrder,
            userTypeIds: [...new Set(input.userTypeIds)],
        };
    }

    update(
        id: string,
        fields: {
            title?: string;
            notes?: string;
            status?: CapabilityStatus;
            userTypeIds?: string[];
        },
    ): Omit<CapabilityDTO, 'scenarios'> | null {
        const existing = this.findById(id);
        if (!existing) return null;
        const title = fields.title ?? existing.title;
        const notes = fields.notes ?? existing.notes;
        const status = fields.status ?? existing.status;

        this.db
            .query(
                'UPDATE capabilities SET title = ?, notes = ?, status = ? WHERE id = ?',
            )
            .run(title, notes, status, id);

        if (fields.userTypeIds) {
            this.replaceUserTypeLinks(id, fields.userTypeIds);
        }

        return {
            ...existing,
            title,
            notes,
            status,
            userTypeIds: fields.userTypeIds
                ? [...new Set(fields.userTypeIds)]
                : existing.userTypeIds,
        };
    }

    replaceUserTypeLinks(capabilityId: string, userTypeIds: string[]): void {
        this.db
            .query('DELETE FROM capability_user_types WHERE capability_id = ?')
            .run(capabilityId);
        const stmt = this.db.query(
            'INSERT INTO capability_user_types (capability_id, user_type_id) VALUES (?, ?)',
        );
        for (const roleId of new Set(userTypeIds)) {
            stmt.run(capabilityId, roleId);
        }
    }

    deleteOrphanedInProject(projectId: string): number {
        const result = this.db
            .query(
                `DELETE FROM capabilities
                 WHERE project_id = ?
                 AND id NOT IN (SELECT capability_id FROM capability_user_types)`,
            )
            .run(projectId);
        return result.changes;
    }

    delete(id: string): boolean {
        const result = this.db
            .query('DELETE FROM capabilities WHERE id = ?')
            .run(id);
        return result.changes > 0;
    }
}
