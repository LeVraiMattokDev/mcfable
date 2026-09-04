import { describe, expect, it } from 'vitest';
import { Rng, deriveSeed, parseSeed, splitmix64 } from './rng.ts';

describe('splitmix64', () => {
  it('est déterministe et borné sur 64 bits', () => {
    const [stateA, outA] = splitmix64(0n);
    const [stateB, outB] = splitmix64(0n);
    expect(stateA).toBe(stateB);
    expect(outA).toBe(outB);
    expect(outA).toBeLessThan(1n << 64n);
    expect(outA).toBeGreaterThanOrEqual(0n);
  });

  it('correspond au vecteur de référence de splitmix64', () => {
    // Première sortie de splitmix64 pour un état initial 0 (valeur publiée).
    const [, out] = splitmix64(0n);
    expect(out).toBe(0xe220a8397b1dcdafn);
  });
});

describe('deriveSeed', () => {
  it('dépend de l’ordre des salts', () => {
    expect(deriveSeed(42n, 1, 2)).not.toBe(deriveSeed(42n, 2, 1));
    expect(deriveSeed(42n, 1, 2)).toBe(deriveSeed(42n, 1, 2));
  });

  it('accepte des coordonnées négatives', () => {
    expect(deriveSeed(7n, -3, 5)).not.toBe(deriveSeed(7n, 3, 5));
  });
});

describe('parseSeed', () => {
  it('garde les entiers tels quels', () => {
    expect(parseSeed('123')).toBe(123n);
    expect(parseSeed('  0  ')).toBe(0n);
    expect(parseSeed('-1')).toBe((1n << 64n) - 1n);
  });

  it('hache les textes de façon stable', () => {
    expect(parseSeed('reborn')).toBe(parseSeed('reborn'));
    expect(parseSeed('reborn')).not.toBe(parseSeed('Reborn'));
    expect(parseSeed('')).toBe(0xcbf29ce484222325n);
  });
});

describe('Rng', () => {
  it('produit la même séquence pour la même seed', () => {
    const a = new Rng(1234n);
    const b = new Rng(1234n);
    for (let i = 0; i < 1000; i++) {
      expect(a.nextU32()).toBe(b.nextU32());
    }
  });

  it('produit des séquences différentes pour des seeds différentes', () => {
    const a = new Rng(1n);
    const b = new Rng(2n);
    const values = Array.from({ length: 8 }, () => [a.nextU32(), b.nextU32()]);
    expect(values.some(([x, y]) => x !== y)).toBe(true);
  });

  it('est figé sur des valeurs de référence (garantie de compatibilité des mondes)', () => {
    const rng = new Rng(0n);
    const first = [rng.nextU32(), rng.nextU32(), rng.nextU32(), rng.nextU32()];
    expect(first).toEqual([3737715805, 2584255861, 2876756834, 3286328325]);
  });

  it('borne nextFloat sur [0, 1)', () => {
    const rng = new Rng(99n);
    for (let i = 0; i < 10000; i++) {
      const value = rng.nextFloat();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('couvre uniformément nextInt et nextRange', () => {
    const rng = new Rng(5n);
    const counts = new Array<number>(6).fill(0);
    for (let i = 0; i < 6000; i++) counts[rng.nextInt(6)]++;
    for (const count of counts) expect(count).toBeGreaterThan(800);

    for (let i = 0; i < 1000; i++) {
      const value = rng.nextRange(-2, 2);
      expect(value).toBeGreaterThanOrEqual(-2);
      expect(value).toBeLessThanOrEqual(2);
    }
  });

  it('nextBool respecte la probabilité demandée', () => {
    const rng = new Rng(77n);
    let hits = 0;
    for (let i = 0; i < 10000; i++) if (rng.nextBool(0.25)) hits++;
    expect(hits).toBeGreaterThan(2200);
    expect(hits).toBeLessThan(2800);
  });

  it('fork donne un générateur indépendant et déterministe', () => {
    const a = new Rng(10n).fork(3);
    const b = new Rng(10n).fork(3);
    const c = new Rng(10n).fork(4);
    expect(a.nextU32()).toBe(b.nextU32());
    expect(a.nextU32()).not.toBe(c.nextU32());
  });
});
