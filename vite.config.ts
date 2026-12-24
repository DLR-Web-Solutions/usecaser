import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

const apiPort = process.env.PORT ?? process.env.APP_PORT ?? '3000';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            '@': resolve(import.meta.dirname, 'src'),
        },
    },
    build: {
        outDir: 'dist/client',
        emptyOutDir: true,
    },
    server: {
        port: Number(process.env.VITE_PORT ?? 5173),
        proxy: {
            '/api': {
                target: `http://127.0.0.1:${apiPort}`,
                changeOrigin: true,
            },
            '/health': {
                target: `http://127.0.0.1:${apiPort}`,
                changeOrigin: true,
            },
            '/ready': {
                target: `http://127.0.0.1:${apiPort}`,
                changeOrigin: true,
            },
        },
    },
});
