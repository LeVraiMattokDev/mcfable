import { describe, test } from 'vitest';
import { Rng, deriveSeed } from './rng.ts';

describe('rng', () => {
  test('débit du générateur', async ({ bench }) => {
    const rng = new Rng(1n);
    await bench.compare(
      bench('Rng.nextU32 x 4096 (un sous-chunk)', () => {
        for (let i = 0; i < 4096; i++) rng.nextU32();
      }),
      bench('deriveSeed(world, cx, cz)', () => {
        deriveSeed(123456789n, 12, -7);
      }),
    );
  });
});
