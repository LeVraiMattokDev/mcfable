# Formats binaires

Tous les formats commencent par un header versionné. Les versions courantes sont dans
`packages/core/src/version.ts` (`FORMAT_VERSIONS`). Un lecteur refuse une version supérieure à la
sienne et migre une version inférieure.

Conventions communes : little-endian, entiers via `DataView`, chaînes en UTF-8 préfixées par leur
longueur en `u16`.

## Chunk (`FORMAT_VERSIONS.chunk` = 1)

Utilisé tel quel pour la sauvegarde IndexedDB et pour le message réseau `CHUNK`.

```
offset  taille  champ
0       4       magic "RMCC"
4       u16     version
6       i32     cx
10      i32     cz
14      u16     bitmask des sous-chunks présents (bit i = sous-chunk i non vide)
16      ...     pour chaque sous-chunk présent, dans l'ordre : blocs, meta, lumière (voir ci-dessous)
```

Le détail de l'encodage des sous-chunks (RLE puis deflate via `CompressionStream`) est fixé en phase 1.
La lumière est recalculée au chargement si absente.

## Sauvegarde (`FORMAT_VERSIONS.save` = 1)

Un monde = une base IndexedDB `rebornmc-world-<id>` avec les stores :

| Store      | Clé       | Contenu                                                          |
| ---------- | --------- | ---------------------------------------------------------------- |
| `meta`     | `'world'` | nom, seed (string décimale), version, heure, spawn, règles       |
| `chunks`   | `"cx,cz"` | chunk sérialisé (format ci-dessus), seulement s'il a été modifié |
| `players`  | id joueur | position, inventaire, vie, faim, lit                             |
| `entities` | `"cx,cz"` | entités du chunk                                                 |

L'export fichier concatène ces stores dans un conteneur unique, défini en phase 2.

## Migrations

Chaque format expose `migrate(fromVersion, data)`. Les migrations sont testées par aller-retour
(sérialiser en version N, relire en version N+1).
