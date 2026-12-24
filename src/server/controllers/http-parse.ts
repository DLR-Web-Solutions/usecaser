import type { Context } from 'hono';
import type { z } from 'zod';
import { AppError, validationError } from '../lib/errors';

export function requireParam(c: Context, name: string): string {
    const value = c.req.param(name);
    if (!value) {
        throw new AppError(
            400,
            'VALIDATION_ERROR',
            `Missing route parameter: ${name}`,
        );
    }
    return value;
}

export async function parseJsonBody<TSchema extends z.ZodTypeAny>(
    c: Context,
    schema: TSchema,
): Promise<z.infer<TSchema>> {
    let raw: unknown;
    try {
        raw = await c.req.json();
    } catch {
        throw new AppError(400, 'INVALID_JSON', 'Request body must be JSON');
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
        throw validationError(parsed.error);
    }
    return parsed.data;
}
