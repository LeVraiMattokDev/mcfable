import { createSignalingServer } from './server.ts';

const port = Number(process.env.PORT ?? 8787);
const server = await createSignalingServer({ port });
console.log(`[signaling] en écoute sur le port ${server.port}`);

const shutdown = (): void => {
  void server.close().then(() => process.exit(0));
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
