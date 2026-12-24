import type { Database } from 'bun:sqlite';
import type { ProjectSummary } from '@/shared/schemas';

interface ProjectRow {
    id: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
    user_type_count?: number;
    capability_count?: number;
    scenario_count?: number;
}

export class ProjectRepository {
    constructor(private readonly db: Database) {}

    listSummaries(): ProjectSummary[] {
        const rows = this.db
            .query<ProjectRow, []>(
                `SELECT
                    p.id,
                    p.name,
                    p.description,
                    p.created_at,
                    p.updated_at,
                    (SELECT COUNT(*) FROM user_types ut WHERE ut.project_id = p.id) AS user_type_count,
                    (SELECT COUNT(*) FROM capabilities c WHERE c.project_id = p.id) AS capability_count,
                    (SELECT COUNT(*) FROM scenarios s INNER JOIN capabilities c ON c.id = s.capability_id WHERE c.project_id = p.id) AS scenario_count
                FROM projects p
                ORDER BY p.updated_at DESC, p.created_at DESC`,
            )
            .all();

        return rows.map((row) => ({
            id: row.id,
            name: row.name,
            description: row.description,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            userTypeCount: row.user_type_count ?? 0,
            capabilityCount: row.capability_count ?? 0,
            scenarioCount: row.scenario_count ?? 0,
        }));
    }

    findById(id: string): Omit<ProjectRow, 'user_type_count'> | null {
        return (
            this.db
                .query<ProjectRow, [string]>(
                    'SELECT id, name, description, created_at, updated_at FROM projects WHERE id = ?',
                )
                .get(id) ?? null
        );
    }

    insert(input: {
        id: string;
        name: string;
        description: string;
        now: string;
    }): void {
        this.db
            .query(
                'INSERT INTO projects (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
            )
            .run(input.id, input.name, input.description, input.now, input.now);
    }

    update(
        id: string,
        fields: { name?: string; description?: string; now: string },
    ): boolean {
        const existing = this.findById(id);
        if (!existing) return false;
        this.db
            .query(
                'UPDATE projects SET name = ?, description = ?, updated_at = ? WHERE id = ?',
            )
            .run(
                fields.name ?? existing.name,
                fields.description ?? existing.description,
                fields.now,
                id,
            );
        return true;
    }

    touch(id: string, now: string): void {
        this.db
            .query('UPDATE projects SET updated_at = ? WHERE id = ?')
            .run(now, id);
    }

    delete(id: string): boolean {
        const result = this.db
            .query('DELETE FROM projects WHERE id = ?')
            .run(id);
        return result.changes > 0;
    }
}
