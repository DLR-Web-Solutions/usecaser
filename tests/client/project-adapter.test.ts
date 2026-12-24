import { describe, expect, test } from 'bun:test';
import {
    ProjectModel,
    ProjectSummaryModel,
    filterAndSortCapabilities,
} from '@/client/adapters/project.adapter';

describe('ProjectModel adapter', () => {
    test('provides safe defaults for partial or null API payloads', () => {
        const summary = new ProjectSummaryModel({ id: 'p1', name: null });
        expect(summary.name).toBe('Untitled Project');
        expect(summary.capabilityCount).toBe(0);

        const model = new ProjectModel({
            id: 'p1',
            name: 'Demo',
            user_types: [{ id: 'r1', name: 'Guest', sort_order: 0 }],
            capabilities: [
                {
                    id: 'c1',
                    title: 'Browse catalog',
                    status: 'unknown-status',
                    userTypeIds: ['r1'],
                    scenarios: [
                        {
                            id: 's1',
                            whenText: 'Guest opens home',
                            thenText: 'Catalog renders',
                        },
                    ],
                },
            ],
        });

        expect(model.userTypes[0]?.name).toBe('Guest');
        expect(model.capabilities[0]?.status).toBe('draft');
        expect(model.capabilitiesForRole('r1')).toHaveLength(1);
        expect(model.totalScenarios).toBe(1);
    });

    test('filters capabilities by search query, status, and sorts by title or status', () => {
        const model = new ProjectModel({
            id: 'p1',
            name: 'Demo',
            userTypes: [{ id: 'r1', name: 'Admin' }],
            capabilities: [
                {
                    id: 'c1',
                    title: 'Zebra export',
                    status: 'done',
                    sortOrder: 0,
                    userTypeIds: ['r1'],
                    scenarios: [],
                },
                {
                    id: 'c2',
                    title: 'Approve invoice',
                    notes: 'Requires PDF preview',
                    status: 'draft',
                    sortOrder: 1,
                    userTypeIds: ['r1'],
                    scenarios: [
                        {
                            id: 's1',
                            whenText: 'Admin clicks approve',
                            thenText: 'Status becomes Approved',
                        },
                    ],
                },
            ],
        });

        const bySearch = filterAndSortCapabilities(model.capabilities, {
            search: 'invoice',
            status: 'all',
            sortBy: 'order',
            sortDir: 'asc',
        });
        expect(bySearch.map((c) => c.id)).toEqual(['c2']);

        const byTitle = filterAndSortCapabilities(model.capabilities, {
            search: '',
            status: 'all',
            sortBy: 'title',
            sortDir: 'asc',
        });
        expect(byTitle.map((c) => c.id)).toEqual(['c2', 'c1']);

        const byStatus = filterAndSortCapabilities(model.capabilities, {
            search: '',
            status: 'done',
            sortBy: 'order',
            sortDir: 'asc',
        });
        expect(byStatus.map((c) => c.id)).toEqual(['c1']);
    });
});
