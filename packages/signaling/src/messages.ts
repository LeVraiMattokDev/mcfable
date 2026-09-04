import { FORMAT_VERSIONS } from '@rebornmc/core';

/** Premier message envoyé par le serveur à toute connexion. */
export interface HelloMessage {
  t: 'hello';
  version: number;
}

export function helloMessage(): HelloMessage {
  return { t: 'hello', version: FORMAT_VERSIONS.signaling };
}
