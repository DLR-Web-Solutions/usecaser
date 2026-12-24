import { createApp } from './app';

const port = Number(process.env.PORT ?? process.env.APP_PORT ?? 3000);
const { app } = createApp({ seedIfEmpty: true });

const server = Bun.serve({
    port,
    fetch: app.fetch,
});

console.log(`usecaser server listening on http://127.0.0.1:${server.port}`);
