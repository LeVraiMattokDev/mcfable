/**
 * Générateurs pseudo-aléatoires déterministes.
 *
 * - `splitmix64` sert à dériver des seeds 64 bits (monde -> chunk -> feature).
 * - `Rng` est un xoshiro128** : rapide, sur 32 bits, état de 128 bits.
 *
 * Tout est reproductible : même seed, même séquence, quelle que soit la plateforme.
 */

const MASK64 = (1n << 64n) - 1n;
const GOLDEN = 0x9e3779b97f4a7c15n;

/** Une étape de splitmix64 : retourne [nouvel état, sortie]. */
export function splitmix64(state: bigint): [bigint, bigint] {
  const next = (state + GOLDEN) & MASK64;
  let z = next;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
  z = z ^ (z >> 31n);
  return [next, z];
}

/**
 * Dérive une seed à partir d'une seed parente et d'entiers de contexte
 * (par exemple `deriveSeed(world, cx, cz, PURPOSE_TREES)`).
 */
export function deriveSeed(parent: bigint, ...salts: number[]): bigint {
  let state = BigInt.asUintN(64, parent);
  for (const salt of salts) {
    // Le salt est mélangé dans l'état avant chaque étape pour que
    // (1, 2) et (2, 1) donnent des seeds différentes.
    state = (state ^ (BigInt.asUintN(64, BigInt(Math.trunc(salt))) * GOLDEN)) & MASK64;
    [state] = splitmix64(state);
  }
  return splitmix64(state)[1];
}

/**
 * Convertit la saisie d'un joueur en seed 64 bits : un entier est pris tel quel,
 * n'importe quel autre texte est haché (FNV-1a 64 bits).
 */
export function parseSeed(input: string): bigint {
  const trimmed = input.trim();
  if (/^[+-]?\d+$/.test(trimmed)) {
    return BigInt.asUintN(64, BigInt(trimmed));
  }
  let hash = 0xcbf29ce484222325n;
  for (const char of trimmed) {
    hash ^= BigInt(char.codePointAt(0) ?? 0);
    hash = (hash * 0x100000001b3n) & MASK64;
  }
  return hash;
}

function rotl(x: number, k: number): number {
  return ((x << k) | (x >>> (32 - k))) >>> 0;
}

/** xoshiro128**, état interne de quatre mots de 32 bits. */
export class Rng {
  private s0 = 0;
  private s1 = 0;
  private s2 = 0;
  private s3 = 0;

  constructor(seed: bigint) {
    let state = BigInt.asUintN(64, seed);
    let out: bigint;
    [state, out] = splitmix64(state);
    this.s0 = Number(out & 0xffffffffn);
    this.s1 = Number(out >> 32n);
    [, out] = splitmix64(state);
    this.s2 = Number(out & 0xffffffffn);
    this.s3 = Number(out >> 32n);
  }

  /** Entier non signé uniforme sur [0, 2^32). */
  nextU32(): number {
    const result = Math.imul(rotl(Math.imul(this.s1, 5) >>> 0, 7), 9) >>> 0;
    const t = (this.s1 << 9) >>> 0;
    this.s2 = (this.s2 ^ this.s0) >>> 0;
    this.s3 = (this.s3 ^ this.s1) >>> 0;
    this.s1 = (this.s1 ^ this.s2) >>> 0;
    this.s0 = (this.s0 ^ this.s3) >>> 0;
    this.s2 = (this.s2 ^ t) >>> 0;
    this.s3 = rotl(this.s3, 11);
    return result;
  }

  /** Flottant uniforme sur [0, 1). */
  nextFloat(): number {
    return this.nextU32() / 4294967296;
  }

  /** Entier uniforme sur [0, maxExclusive). */
  nextInt(maxExclusive: number): number {
    return Math.floor(this.nextFloat() * maxExclusive);
  }

  /** Entier uniforme sur [min, max] inclus. */
  nextRange(min: number, max: number): number {
    return min + this.nextInt(max - min + 1);
  }

  /** Vrai avec la probabilité `probability`. */
  nextBool(probability = 0.5): boolean {
    return this.nextFloat() < probability;
  }

  /** Un nouveau générateur indépendant, dérivé de celui-ci. */
  fork(salt = 0): Rng {
    const hi = BigInt(this.nextU32());
    const lo = BigInt(this.nextU32());
    return new Rng(deriveSeed((hi << 32n) | lo, salt));
  }
}
