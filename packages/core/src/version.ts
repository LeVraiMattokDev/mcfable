/**
 * Versions des formats binaires. Chaque format commence par un header
 * qui embarque sa version, dès le premier commit, pour permettre les
 * migrations (voir docs/FORMATS.md et docs/PROTOCOL.md).
 */
export const FORMAT_VERSIONS = {
  /** Sérialisation d'un chunk (sauvegarde et message CHUNK). */
  chunk: 1,
  /** Structure d'un monde sauvegardé dans IndexedDB et export fichier. */
  save: 1,
  /** Messages réseau hôte <-> client. */
  protocol: 1,
  /** Messages JSON du serveur de signaling. */
  signaling: 1,
} as const;

export type FormatName = keyof typeof FORMAT_VERSIONS;
