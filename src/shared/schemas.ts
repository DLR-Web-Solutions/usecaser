import { z } from 'zod';

export const capabilityStatusSchema = z.enum(['draft', 'ready', 'done']);
export type CapabilityStatus = z.infer<typeof capabilityStatusSchema>;

export const capabilityStatusTone = {
    draft: 'neutral',
    ready: 'info',
    done: 'success',
} as const;

export const capabilityStatusLabel: Record<CapabilityStatus, string> = {
    draft: 'Draft',
    ready: 'Ready',
    done: 'Done',
};

const trimmedRequired = (label: string, max = 160) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(max, `${label} must be at most ${max} characters`);

const trimmedOptional = (max = 2000) =>
    z
        .string()
        .trim()
        .max(max, `Must be at most ${max} characters`)
        .optional()
        .default('');

export const createProjectSchema = z.object({
    name: trimmedRequired('Project name', 120),
    description: trimmedOptional(500),
    seedStarter: z.boolean().optional().default(false),
});

export const updateProjectSchema = z
    .object({
        name: trimmedRequired('Project name', 120).optional(),
        description: z.string().trim().max(500).optional(),
    })
    .refine(
        (val) => val.name !== undefined || val.description !== undefined,
        'Provide at least one field to update',
    );

export const createUserTypeSchema = z.object({
    name: trimmedRequired('User type name', 80),
    description: trimmedOptional(300),
});

export const updateUserTypeSchema = z
    .object({
        name: trimmedRequired('User type name', 80).optional(),
        description: z.string().trim().max(300).optional(),
    })
    .refine(
        (val) => val.name !== undefined || val.description !== undefined,
        'Provide at least one field to update',
    );

export const createCapabilitySchema = z.object({
    title: trimmedRequired('Capability', 200),
    notes: trimmedOptional(2000),
    status: capabilityStatusSchema.optional().default('draft'),
    userTypeIds: z
        .array(z.string().trim().min(1))
        .min(1, 'Select at least one user type'),
});

export const updateCapabilitySchema = z
    .object({
        title: trimmedRequired('Capability', 200).optional(),
        notes: z.string().trim().max(2000).optional(),
        status: capabilityStatusSchema.optional(),
        userTypeIds: z
            .array(z.string().trim().min(1))
            .min(1, 'At least one user type is required')
            .optional(),
    })
    .refine(
        (val) =>
            val.title !== undefined ||
            val.notes !== undefined ||
            val.status !== undefined ||
            val.userTypeIds !== undefined,
        'Provide at least one field to update',
    );

export const createScenarioSchema = z.object({
    givenText: trimmedOptional(400),
    whenText: trimmedRequired('When condition/action', 500),
    thenText: trimmedRequired('Expected result', 500),
    userTypeId: z.string().trim().min(1).nullable().optional().default(null),
});

export const updateScenarioSchema = z
    .object({
        givenText: z.string().trim().max(400).optional(),
        whenText: trimmedRequired('When condition/action', 500).optional(),
        thenText: trimmedRequired('Expected result', 500).optional(),
        userTypeId: z.string().trim().min(1).nullable().optional(),
    })
    .refine(
        (val) =>
            val.givenText !== undefined ||
            val.whenText !== undefined ||
            val.thenText !== undefined ||
            val.userTypeId !== undefined,
        'Provide at least one field to update',
    );

export const importProjectSchema = z.object({
    name: trimmedRequired('Project name', 120),
    description: trimmedOptional(500),
    userTypes: z
        .array(
            z.object({
                id: z.string().trim().min(1),
                name: trimmedRequired('User type name', 80),
                description: trimmedOptional(300),
                sortOrder: z.number().int().nonnegative().optional().default(0),
            }),
        )
        .default([]),
    capabilities: z
        .array(
            z.object({
                id: z.string().trim().min(1).optional(),
                title: trimmedRequired('Capability', 200),
                notes: trimmedOptional(2000),
                status: capabilityStatusSchema.optional().default('draft'),
                sortOrder: z.number().int().nonnegative().optional().default(0),
                userTypeIds: z
                    .array(z.string().trim().min(1))
                    .min(1, 'Imported capability requires a user type'),
                scenarios: z
                    .array(
                        z.object({
                            givenText: trimmedOptional(400),
                            whenText: trimmedRequired(
                                'When condition/action',
                                500,
                            ),
                            thenText: trimmedRequired('Expected result', 500),
                            userTypeId: z
                                .string()
                                .trim()
                                .min(1)
                                .nullable()
                                .optional()
                                .default(null),
                            sortOrder: z
                                .number()
                                .int()
                                .nonnegative()
                                .optional()
                                .default(0),
                        }),
                    )
                    .default([]),
            }),
        )
        .default([]),
});

export interface ScenarioDTO {
    id: string;
    capabilityId: string;
    userTypeId: string | null;
    givenText: string;
    whenText: string;
    thenText: string;
    sortOrder: number;
}

export interface CapabilityDTO {
    id: string;
    projectId: string;
    title: string;
    notes: string;
    status: CapabilityStatus;
    sortOrder: number;
    userTypeIds: string[];
    scenarios: ScenarioDTO[];
}

export interface UserTypeDTO {
    id: string;
    projectId: string;
    name: string;
    description: string;
    sortOrder: number;
}

export interface ProjectSummary {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
    userTypeCount: number;
    capabilityCount: number;
    scenarioCount: number;
}

export interface ProjectBundle {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
    userTypes: UserTypeDTO[];
    capabilities: CapabilityDTO[];
}
