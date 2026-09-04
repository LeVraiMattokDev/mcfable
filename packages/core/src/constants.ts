/** Nom public du jeu. */
export const GAME_NAME = 'RebornMC';

/** Largeur et profondeur d'un chunk (colonne 16x16x256). */
export const CHUNK_WIDTH = 16;
/** Hauteur totale du monde en blocs (y de 0 à 255). */
export const CHUNK_HEIGHT = 256;
/** Arête d'un sous-chunk cubique. */
export const SUBCHUNK_SIZE = 16;
/** Nombre de sous-chunks empilés dans un chunk. */
export const SUBCHUNKS_PER_CHUNK = CHUNK_HEIGHT / SUBCHUNK_SIZE;
/** Nombre de blocs dans un sous-chunk. */
export const SUBCHUNK_VOLUME = SUBCHUNK_SIZE * SUBCHUNK_SIZE * SUBCHUNK_SIZE;

/** Niveau de la mer (y du dernier bloc d'eau). */
export const SEA_LEVEL = 62;

/** Ticks de simulation par seconde. */
export const TICK_RATE = 20;
/** Durée d'un tick en millisecondes. */
export const TICK_MS = 1000 / TICK_RATE;
