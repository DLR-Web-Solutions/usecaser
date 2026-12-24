import {
    capabilityStatusSchema,
    type CapabilityDTO,
    type CapabilityStatus,
    type ProjectBundle,
    type ScenarioDTO,
    type UserTypeDTO,
} from '@/shared/schemas';

export type RawRecord = Record<string, unknown>;

function str(val: unknown, fallback = ''): string {
    return typeof val === 'string' ? val : fallback;
}

function num(val: unknown, fallback = 0): number {
    return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function normalizeStatus(val: unknown): CapabilityStatus {
    const parsed = capabilityStatusSchema.safeParse(val);
    return parsed.success ? parsed.data : 'draft';
}

function mapUserType(raw: RawRecord, projectId: string): UserTypeDTO {
    return {
        id: str(raw.id),
        projectId: str(raw.projectId ?? raw.project_id, projectId),
        name: str(raw.name, 'Untitled Role'),
        description: str(raw.description),
        sortOrder: num(raw.sortOrder ?? raw.sort_order, 0),
    };
}

function mapScenario(raw: RawRecord, capabilityId: string): ScenarioDTO {
    const rawRole = raw.userTypeId ?? raw.user_type_id;
    return {
        id: str(raw.id),
        capabilityId: str(raw.capabilityId ?? raw.capability_id, capabilityId),
        userTypeId: typeof rawRole === 'string' && rawRole ? rawRole : null,
        givenText: str(raw.givenText ?? raw.given_text),
        whenText: str(raw.whenText ?? raw.when_text),
        thenText: str(raw.thenText ?? raw.then_text),
        sortOrder: num(raw.sortOrder ?? raw.sort_order, 0),
    };
}

function mapCapability(raw: RawRecord, projectId: string): CapabilityDTO {
    const id = str(raw.id);
    const rawIds = raw.userTypeIds ?? raw.user_type_ids;
    const userTypeIds = Array.isArray(rawIds)
        ? rawIds.filter((item): item is string => typeof item === 'string')
        : [];
    const rawScenarios = Array.isArray(raw.scenarios) ? raw.scenarios : [];

    return {
        id,
        projectId: str(raw.projectId ?? raw.project_id, projectId),
        title: str(raw.title, 'Untitled Capability'),
        notes: str(raw.notes),
        status: normalizeStatus(raw.status),
        sortOrder: num(raw.sortOrder ?? raw.sort_order, 0),
        userTypeIds,
        scenarios: rawScenarios
            .filter((item): item is RawRecord =>
                Boolean(item && typeof item === 'object'),
            )
            .map((item) => mapScenario(item, id)),
    };
}

export class ProjectSummaryModel {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly userTypeCount: number;
    readonly capabilityCount: number;
    readonly scenarioCount: number;

    constructor(raw: RawRecord = {}) {
        this.id = str(raw.id);
        this.name = str(raw.name, 'Untitled Project');
        this.description = str(raw.description);
        this.createdAt = str(raw.createdAt ?? raw.created_at);
        this.updatedAt = str(raw.updatedAt ?? raw.updated_at);
        this.userTypeCount = num(raw.userTypeCount ?? raw.user_type_count, 0);
        this.capabilityCount = num(
            raw.capabilityCount ?? raw.capability_count,
            0,
        );
        this.scenarioCount = num(raw.scenarioCount ?? raw.scenario_count, 0);
    }
}

function mapRecordArray<T>(
    source: unknown,
    mapper: (item: RawRecord) => T,
): T[] {
    if (!Array.isArray(source)) {
        return [];
    }
    return source
        .filter((item): item is RawRecord =>
            Boolean(item && typeof item === 'object'),
        )
        .map(mapper);
}

export class ProjectModel implements ProjectBundle {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly userTypes: UserTypeDTO[];
    readonly capabilities: CapabilityDTO[];

    constructor(raw: RawRecord = {}) {
        this.id = str(raw.id);
        this.name = str(raw.name, 'Untitled Project');
        this.description = str(raw.description);
        this.createdAt = str(raw.createdAt ?? raw.created_at);
        this.updatedAt = str(raw.updatedAt ?? raw.updated_at);

        this.userTypes = mapRecordArray(raw.userTypes ?? raw.user_types, (r) =>
            mapUserType(r, this.id),
        );
        this.capabilities = mapRecordArray(raw.capabilities, (c) =>
            mapCapability(c, this.id),
        );
    }

    capabilitiesForRole(roleId: string): CapabilityDTO[] {
        return this.capabilities.filter((cap) =>
            cap.userTypeIds.includes(roleId),
        );
    }

    get totalScenarios(): number {
        return this.capabilities.reduce(
            (sum, cap) => sum + cap.scenarios.length,
            0,
        );
    }
}

export interface CapabilityFilterOptions {
    search: string;
    status: 'all' | CapabilityStatus;
    sortBy: 'order' | 'title' | 'status';
    sortDir: 'asc' | 'desc';
}

const statusRank: Record<CapabilityStatus, number> = {
    draft: 0,
    ready: 1,
    done: 2,
};

export function filterAndSortCapabilities(
    items: CapabilityDTO[],
    options: CapabilityFilterOptions,
): CapabilityDTO[] {
    const query = options.search.trim().toLowerCase();
    const filtered = items.filter((cap) => {
        if (options.status !== 'all' && cap.status !== options.status) {
            return false;
        }
        if (!query) return true;
        const inCap =
            cap.title.toLowerCase().includes(query) ||
            cap.notes.toLowerCase().includes(query);
        if (inCap) return true;
        return cap.scenarios.some(
            (sc) =>
                sc.givenText.toLowerCase().includes(query) ||
                sc.whenText.toLowerCase().includes(query) ||
                sc.thenText.toLowerCase().includes(query),
        );
    });

    const dir = options.sortDir === 'desc' ? -1 : 1;
    return [...filtered].sort((a, b) => {
        if (options.sortBy === 'title') {
            return a.title.localeCompare(b.title) * dir;
        }
        if (options.sortBy === 'status') {
            return (statusRank[a.status] - statusRank[b.status]) * dir;
        }
        return (a.sortOrder - b.sortOrder) * dir;
    });
}
