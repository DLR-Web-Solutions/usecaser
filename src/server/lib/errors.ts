import type { ZodError } from 'zod';

export type ErrorStatus = 400 | 404 | 409 | 422 | 500;

export class AppError extends Error {
    readonly code: string;
    readonly status: ErrorStatus;
    readonly details: unknown[];

    constructor(
        status: ErrorStatus,
        code: string,
        message: string,
        details: unknown[] = [],
    ) {
        super(message);
        this.name = 'AppError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export function validationError(error: ZodError): AppError {
    const details = error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
    }));
    const firstMessage = details[0]?.message ?? 'Invalid request payload';
    return new AppError(400, 'VALIDATION_ERROR', firstMessage, details);
}

export function notFoundError(entity: string): AppError {
    return new AppError(404, 'NOT_FOUND', `${entity} not found`);
}
