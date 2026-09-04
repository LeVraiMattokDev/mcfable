# Décisions

Une entrée datée par décision qui engage les phases suivantes. Cinq lignes max.

## 2026-09-04 · Nom du jeu : RebornMC

Choix du propriétaire du projet. Le suffixe « MC » évoque Minecraft, ce qui peut poser une question de
marque à la publication ; le contenu (textures, sons, noms de blocs, items et créatures) reste 100 %
original. Le nom est centralisé dans `GAME_NAME` (`packages/core/src/constants.ts`).

## 2026-09-04 · Le solo tourne sur la boucle hôte via un transport loopback

`HostSession` fait autorité en solo comme en multi. Le solo utilise `createLoopbackPair()`
(`packages/net`) à la place de WebRTC. Conséquence : aucune logique dupliquée, et le multi ne peut
pas diverger du solo. Coût : un encodage/décodage des messages même en solo, jugé négligeable.

## 2026-09-04 · Un seul codec de chunk pour la sauvegarde et le réseau

Le message `CHUNK` transporte exactement le payload écrit dans IndexedDB (`FORMAT_VERSIONS.chunk`).
Une seule implémentation à tester et à migrer. Le cache client des chunks reçus est donc directement
réutilisable comme sauvegarde locale.

## 2026-09-04 · Sources TS exécutées telles quelles, sans build par package

Les packages exportent `./src/index.ts`. Vite consomme les sources dans le navigateur, Node 22 les
exécute nativement (type stripping) pour `signaling` et `tools`. D'où `erasableSyntaxOnly` et les
imports relatifs avec extension `.ts`. Seuls `game` (navigateur) et `signaling` (bundle Node) buildent.
