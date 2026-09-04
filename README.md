# RebornMC

Jeu sandbox voxel dans le navigateur : monde infini généré depuis une seed, minage, craft, survie,
créatures, multijoueur P2P via WebRTC. Assets 100 % originaux.

## Démarrer

Prérequis : Node 22.18 ou plus récent, et pnpm 10 (`npm install -g pnpm@10`). Toujours utiliser
`pnpm`, jamais `npm install`, sinon les workspaces ne sont pas liés.

```bash
pnpm install
pnpm dev            # ouvre le jeu sur http://localhost:5173
pnpm dev:signaling  # serveur de signaling (multijoueur)
```

## Scripts

| Commande         | Effet                                   |
| ---------------- | --------------------------------------- |
| `pnpm test`      | tests Vitest et couverture de `core`    |
| `pnpm bench`     | benchmarks (génération, meshing)        |
| `pnpm lint`      | ESLint et Prettier                      |
| `pnpm typecheck` | `tsc` sur chaque package                |
| `pnpm build`     | build du jeu et du serveur de signaling |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Formats binaires](docs/FORMATS.md)
- [Protocole réseau](docs/PROTOCOL.md)
- [Décisions](docs/DECISIONS.md)
- [Assets](docs/ASSETS.md)
