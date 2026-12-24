import type { Database } from 'bun:sqlite';
import type { ScenarioDTO } from '@/shared/schemas';

interface ScenarioRow {
    id: string;
    capability_id: string;
    user_type_id: string | null;
    given_text: string;
    when_text: string;
    then_text: string;
    sort_order: number;
}

function mapScenario(row: ScenarioRow): ScenarioDTO {
    return {
        id: row.id,
        capabilityId: row.capability_id,
        userTypeId: row.user_type_id,
        givenText: row.given_text,
        whenText: row.when_text,
        thenText: row.then_text,
        sortOrder: row.sort_order,
    };
}

export class ScenarioRepository {
    constructor(private readonly db: Database) {}

    listByProject(projectId: string): ScenarioDTO[] {
        const rows = this.db
            .query<ScenarioRow, [string]>(
                `SELECT s.id, s.capability_id, s.user_type_id, s.given_text, s.when_text, s.then_text, s.sort_order
                 FROM scenarios s
                 INNER JOIN capabilities c ON c.id = s.capability_id
                 WHERE c.project_id = ?
                 ORDER BY s.sort_order ASC, s.created_at ASC`,
            )
            .all(projectId);
        return rows.map(mapScenario);
    }

    findById(id: string): ScenarioDTO | null {
        const row = this.db
            .query<ScenarioRow, [string]>(
                'SELECT id, capability_id, user_type_id, given_text, when_text, then_text, sort_order FROM scenarios WHERE id = ?',
            )
            .get(id);
        return row ? mapScenario(row) : null;
    }

    nextSortOrder(capabilityId: string): number {
        const row = this.db
            .query<{ max_order: number | null }, [string]>(
                'SELECT MAX(sort_order) AS max_order FROM scenarios WHERE capability_id = ?',
            )
            .get(capabilityId);
        return (row?.max_order ?? -1) + 1;
    }

    insert(input: {
        id: string;
        capabilityId: string;
        userTypeId: string | null;
        givenText: string;
        whenText: string;
        thenText: string;
        sortOrder: number;
        now: string;
    }): ScenarioDTO {
        this.db
            .query(
                'INSERT INTO scenarios (id, capability_id, user_type_id, given_text, when_text, then_text, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            )
            .run(
                input.id,
                input.capabilityId,
                input.userTypeId,
                input.givenText,
                input.whenText,
                input.thenText,
                input.sortOrder,
                input.now,
            );
        return {
            id: input.id,
            capabilityId: input.capabilityId,
            userTypeId: input.userTypeId,
            givenText: input.givenText,
            whenText: input.whenText,
            thenText: input.thenText,
            sortOrder: input.sortOrder,
        };
    }

    update(
        id: string,
        fields: {
            givenText?: string;
            whenText?: string;
            thenText?: string;
            userTypeId?: string | null;
        },
    ): ScenarioDTO | null {
        const existing = this.findById(id);
        if (!existing) return null;
        const givenText = fields.givenText ?? existing.givenText;
        const whenText = fields.whenText ?? existing.whenText;
        const thenText = fields.thenText ?? existing.thenText;
        const userTypeId =
            fields.userTypeId !== undefined
                ? fields.userTypeId
                : existing.userTypeId;

        this.db
            .query(
                'UPDATE scenarios SET given_text = ?, when_text = ?, then_text = ?, user_type_id = ? WHERE id = ?',
            )
            .run(givenText, whenText, thenText, userTypeId, id);

        return { ...existing, givenText, whenText, thenText, userTypeId };
    }

    delete(id: string): boolean {
        const result = this.db
            .query('DELETE FROM scenarios WHERE id = ?')
            .run(id);
        return result.changes > 0;
    }
}
