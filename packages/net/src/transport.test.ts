import { describe, expect, it, vi } from 'vitest';
import { createLoopbackPair } from './transport.ts';

function payload(byte: number): ArrayBuffer {
  return new Uint8Array([byte]).buffer;
}

describe('loopback transport', () => {
  it('livre les messages dans l’ordre, au flush, sur le bon canal', () => {
    const pair = createLoopbackPair();
    const received: [string, number][] = [];
    pair.client.onMessage((channel, data) => {
      received.push([channel, new Uint8Array(data)[0]]);
    });

    pair.host.send('reliable', payload(1));
    pair.host.send('unreliable', payload(2));
    expect(received).toEqual([]);

    expect(pair.flush()).toBe(2);
    expect(received).toEqual([
      ['reliable', 1],
      ['unreliable', 2],
    ]);
    expect(pair.flush()).toBe(0);
  });

  it('fonctionne dans les deux sens', () => {
    const pair = createLoopbackPair();
    const onHost = vi.fn();
    pair.host.onMessage(onHost);
    pair.client.send('reliable', payload(9));
    pair.flush();
    expect(onHost).toHaveBeenCalledTimes(1);
  });

  it('ferme les deux bouts et refuse d’envoyer ensuite', () => {
    const pair = createLoopbackPair();
    const onClose = vi.fn();
    pair.client.onClose(onClose);
    pair.host.send('reliable', payload(1));
    pair.host.close();
    expect(pair.host.closed).toBe(true);
    expect(pair.client.closed).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(pair.flush()).toBe(0);
    expect(() => {
      pair.client.send('reliable', payload(1));
    }).toThrow();
  });
});
