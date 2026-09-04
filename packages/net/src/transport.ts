/**
 * Abstraction d'un lien hôte <-> client.
 *
 * Deux canaux, calqués sur les deux DataChannels WebRTC :
 * - `reliable` : ordonné et fiable (blocs, chunks, inventaire, chat, événements).
 * - `unreliable` : non ordonné, pertes acceptées (positions à 20 Hz).
 *
 * Le solo utilise exactement la même abstraction via `createLoopbackPair`,
 * ce qui évite toute logique dupliquée entre solo et multi.
 */
export type Channel = 'reliable' | 'unreliable';

export type MessageHandler = (channel: Channel, data: ArrayBuffer) => void;

export interface Transport {
  send(channel: Channel, data: ArrayBuffer): void;
  onMessage(handler: MessageHandler): void;
  onClose(handler: () => void): void;
  close(): void;
  readonly closed: boolean;
}

interface Queued {
  channel: Channel;
  data: ArrayBuffer;
}

class LoopbackEnd implements Transport {
  private messageHandlers: MessageHandler[] = [];
  private closeHandlers: (() => void)[] = [];
  private outbox: Queued[] = [];
  private peer: LoopbackEnd | undefined;
  closed = false;

  link(peer: LoopbackEnd): void {
    this.peer = peer;
  }

  send(channel: Channel, data: ArrayBuffer): void {
    if (this.closed) throw new Error('transport fermé');
    this.outbox.push({ channel, data });
  }

  onMessage(handler: MessageHandler): void {
    this.messageHandlers.push(handler);
  }

  onClose(handler: () => void): void {
    this.closeHandlers.push(handler);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.outbox.length = 0;
    for (const handler of this.closeHandlers) handler();
    this.peer?.close();
  }

  /** Livre à l'autre bout tout ce qui a été envoyé depuis le dernier flush. */
  flush(): number {
    const peer = this.peer;
    if (!peer || this.outbox.length === 0) return 0;
    const batch = this.outbox;
    this.outbox = [];
    for (const message of batch) {
      if (peer.closed) break;
      for (const handler of peer.messageHandlers) handler(message.channel, message.data);
    }
    return batch.length;
  }
}

export interface LoopbackPair {
  host: Transport;
  client: Transport;
  /** Livre les messages en attente dans les deux sens, retourne le nombre livré. */
  flush(): number;
}

/** Deux transports reliés en mémoire. Les messages sont livrés au `flush()`. */
export function createLoopbackPair(): LoopbackPair {
  const host = new LoopbackEnd();
  const client = new LoopbackEnd();
  host.link(client);
  client.link(host);
  return {
    host,
    client,
    flush: () => host.flush() + client.flush(),
  };
}
