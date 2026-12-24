import axios from 'axios';

export const http = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export function extractErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data as
            { error?: { message?: string } } | undefined;
        if (data?.error?.message) {
            return data.error.message;
        }
        return err.message;
    }
    if (err instanceof Error) {
        return err.message;
    }
    return 'Something went wrong';
}
