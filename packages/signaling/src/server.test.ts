import { afterEach, describe, expect, it } from 'vitest';
import { createSignalingServer, type SignalingServer } from './server.ts';

let server: SignalingServer | undefined;

afterEach(async () => {
  await server?.close();
  server = undefined;
});

/** Attend le premier message texte d'une socket (WebSocket global de Node 22). */
function firstMessage(socket: WebSocket): Promise<string> {
  return new Promise((resolve, reject) => {
    socket.addEventListener(
      'message',
      (event) => {
        resolve(typeof event.data === 'string' ? event.data : '');
      },
      { once: true },
    );
    socket.addEventListener(
      'error',
      () => {
        reject(new Error('erreur de connexion'));
      },
      { once: true },
    );
  });
}

describe('signaling server', () => {
  it('accueille chaque connexion avec un message hello versionné', async () => {
    server = await createSignalingServer({ port: 0, host: '127.0.0.1' });
    expect(server.port).toBeGreaterThan(0);

    const socket = new WebSocket(`ws://127.0.0.1:${server.port}`);
    const first = await firstMessage(socket);
    socket.close();

    expect(JSON.parse(first)).toEqual({ t: 'hello', version: 1 });
  });
});
