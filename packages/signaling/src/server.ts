import { WebSocketServer } from 'ws';
import { helloMessage } from './messages.ts';

export interface SignalingOptions {
  /** 0 pour laisser l'OS choisir (tests). */
  port: number;
  host?: string;
}

export interface SignalingServer {
  readonly port: number;
  close(): Promise<void>;
}

export function createSignalingServer(options: SignalingOptions): Promise<SignalingServer> {
  return new Promise((resolve, reject) => {
    const wss = new WebSocketServer({ port: options.port, host: options.host ?? '0.0.0.0' });

    wss.once('error', reject);
    wss.once('listening', () => {
      const address = wss.address();
      const port = typeof address === 'object' && address !== null ? address.port : options.port;
      resolve({
        port,
        close: () =>
          new Promise<void>((done, fail) => {
            for (const client of wss.clients) client.terminate();
            wss.close((error) => {
              if (error) fail(error);
              else done();
            });
          }),
      });
    });

    wss.on('connection', (socket) => {
      socket.send(JSON.stringify(helloMessage()));
    });
  });
}
