# Architecture de RebornMC

Jeu sandbox voxel dans le navigateur. Monorepo pnpm, TypeScript strict, Three.js pour le rendu,
WebRTC pour le multijoueur. Ce document décrit l'architecture validée avant la phase 0 et évolue
avec les phases (les décisions structurantes sont datées dans `DECISIONS.md`).

## Packages

| Package              | Rôle                                                                                                                                                      | Dépend de           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `packages/core`      | Simulation pure : blocs, chunks, worldgen, physique, lumière, fluides, inventaire, craft, entités, IA, sérialisation, protocole. Zéro DOM, zéro Three.js. | rien                |
| `packages/render`    | Tout ce qui touche Three.js : mesher (worker), atlas, rendu des chunks, caméra, ciel, surlignage, modèles voxel.                                          | core, three         |
| `packages/net`       | Client de signaling, WebRTC (2 DataChannels), codec des messages, `HostSession` / `ClientSession`, transport loopback pour le solo.                       | core                |
| `packages/game`      | L'application Vite : boucle (tick 20 Hz + rendu interpolé), input, HUD, menus, sauvegarde IndexedDB, audio, bootstrap des workers.                        | core, render, net   |
| `packages/signaling` | Serveur Node `ws` : salons à code 6 caractères, relais offer/answer/ICE. Aucune donnée de jeu.                                                            | core (versions), ws |
| `packages/tools`     | `atlas-gen`, `texture-gen`, `sound-gen`, `world-inspect`. Scripts Node.                                                                                   | core                |

Le contenu (blocs, items, recettes, loot, mobs, biomes) vit dans `packages/core/src/data/` sous forme
déclarative (TS ou JSON), jamais en dur dans la logique.

## Règles

- `core` est déterministe : même seed et mêmes inputs donnent le même résultat. Tick fixe à 20 Hz,
  RNG seedé (`Rng`, xoshiro128** dérivé par splitmix64), aucun `Math.random`.
- `core` ne connaît ni le rendu ni le réseau. Ils observent l'état et envoient des commandes.
  ESLint interdit `three`, `ws` et les autres packages dans `core` ; son `tsconfig` n'inclut pas la lib DOM.
- Le solo tourne sur la même boucle hôte que le multi, via un transport loopback en mémoire.
- Tous les formats binaires (chunk, sauvegarde, messages) ont un header versionné (`FORMAT_VERSIONS`).
- Pas de `any`, pas d'`enum` ni de syntaxe non effaçable (`erasableSyntaxOnly`), imports relatifs avec
  extension `.ts` (le code source tourne tel quel sous Node 22 et sous Vite, sans étape de build).

## Structures de données clés

```
BlockDef   { id:u16, name, hardness, tool, opaque, solid, light:0..15, shape, faces, drop, sound }
SubChunk   { blocks:Uint16Array(4096)|null, meta:Uint8Array(4096)|null (4 bits), light:Uint8Array(4096)|null, nonAir:u16, dirty }
           index local = x + z*16 + y*256 ; null = entièrement air ; light = (ciel << 4) | bloc
Chunk      { cx, cz, subs:(SubChunk|null)[16], heightmap:Uint8Array(256), stage:'terrain'|'decorated'|'ready', modified }
World      { seed:bigint, chunks:Map<key,Chunk>, entities:Map<id,Entity>, time:u32, tick() }
Entity     { id:u32, type:u16, pos, vel:Vec3, yaw, pitch, aabb:{halfW,height}, hp, onGround, ai? }
Player     Entity + { inv:{main[27], hotbar[9], armor[4], selected}, hunger, saturation, air, spawn, inputSeq }
ItemStack  { item:u16, count:u8, durability?:u16 }
Recipe     { shaped:bool, pattern|ingredients, result }
```

## Threads

- **main** : rendu, input, UI, simulation à 20 Hz (déplaçable en worker plus tard, `core` étant sans DOM).
- **worker worldgen** : file de priorité centrée sur le joueur, deux passes (terrain, puis décorations
  qui débordent sur les chunks voisins).
- **worker mesh** : greedy meshing et AO par sous-chunk, buffers transférés (jamais copiés).

## Réseau

Topologie en étoile : l'hôte fait autorité, il exécute le même `World` que le solo. Deux DataChannels
par client : `reliable` (ordonné, fiable) et `unreliable` (positions à 20 Hz). Le client prédit son
mouvement (`PLAYER_INPUT` numéroté), l'hôte renvoie `PLAYER_STATE` avec le dernier numéro traité, le
client rejoue les inputs non acquittés. Les autres entités sont interpolées avec 100 ms de retard.
Les chunks sont streamés par distance, avec le même codec que la sauvegarde. Détails dans `PROTOCOL.md`.

## Outillage

- `pnpm dev` : Vite sur `packages/game`. `pnpm dev:signaling` : serveur de signaling sous `node --watch`.
- `pnpm test` : Vitest sur tous les packages, couverture v8 de `core` avec seuil à 80 %.
- `pnpm bench` : benchmarks Vitest (`*.bench.ts`).
- `pnpm lint` : ESLint (type-checked) et Prettier. `pnpm typecheck` : `tsc` par package.
- `pnpm build` : Vite pour `game` et pour `signaling` (bundle Node en mode SSR).
- CI GitHub Actions : install, lint, typecheck, test, build.
