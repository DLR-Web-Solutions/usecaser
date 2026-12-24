import type { Database } from 'bun:sqlite';
import type { UserTypeDTO } from '@/shared/schemas';

interface UserTypeRow {
    id: string;
    project_id: string;
    name: string;
    description: string;
    sort_order: number;
}

function mapUserType(row: UserTypeRow): UserTypeDTO {
    return {
        id: row.id,
        projectId: row.project_id,
        name: row.name,
        description: row.description,
        sortOrder: row.sort_order,
    };
}

export class UserTypeRepository {
    constructor(private readonly db: Database) {}

    listByProject(projectId: string): UserTypeDTO[] {
        const rows = this.db
            .query<UserTypeRow, [string]>(
                'SELECT id, project_id, name, description, sort_order FROM user_types WHERE project_id = ? ORDER BY sort_order ASC, created_at ASC',
            )
            .all(projectId);
        return rows.map(mapUserType);
    }

    findById(id: string): UserTypeDTO | null {
        const row = this.db
            .query<UserTypeRow, [string]>(
                'SELECT id, project_id, name, description, sort_order FROM user_types WHERE id = ?',
            )
            .get(id);
        return row ? mapUserType(row) : null;
    }

    nextSortOrder(projectId: string): number {
        const row = this.db
            .query<{ max_order: number | null }, [string]>(
                'SELECT MAX(sort_order) AS max_order FROM user_types WHERE project_id = ?',
            )
            .get(projectId);
        return (row?.max_order ?? -1) + 1;
    }

    insert(input: {
        id: string;
        projectId: string;
        name: string;
        description: string;
        sortOrder: number;
        now: string;
    }): UserTypeDTO {
        this.db
            .query(
                'INSERT INTO user_types (id, project_id, name, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            )
            .run(
                input.id,
                input.projectId,
                input.name,
                input.description,
                input.sortOrder,
                input.now,
            );
        return {
            id: input.id,
            projectId: input.projectId,
            name: input.name,
            description: input.description,
            sortOrder: input.sortOrder,
        };
    }

    update(
        id: string,
        fields: { name?: string; description?: string },
    ): UserTypeDTO | null {
        const existing = this.findById(id);
        if (!existing) return null;
        const name = fields.name ?? existing.name;
        const description = fields.description ?? existing.description;
        this.db
            .query(
                'UPDATE user_types SET name = ?, description = ? WHERE id = ?',
            )
            .run(name, description, id);
        return { ...existing, name, description };
    }

    delete(id: string): boolean {
        const result = this.db
            .query('DELETE FROM user_types WHERE id = ?')
            .run(id);
        return result.changes > 0;
    }
}
