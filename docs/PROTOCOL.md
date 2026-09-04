# Protocole réseau

Version courante : `FORMAT_VERSIONS.protocol` = 1. Version signaling : `FORMAT_VERSIONS.signaling` = 1.

## Signaling (WebSocket, JSON)

Le serveur ne voit jamais de donnée de jeu. Premier message à toute connexion :
`{ "t": "hello", "version": 1 }`. Messages prévus (phase 7) :

| t           | Sens             | Champs                        |
| ----------- | ---------------- | ----------------------------- |
| `create`    | client → serveur | —                             |
| `created`   | serveur → client | `room` (code 6 caractères)    |
| `join`      | client → serveur | `room`                        |
| `peer`      | serveur → hôte   | `from` (id du nouveau client) |
| `offer`     | relais           | `to`, `from`, `sdp`           |
| `answer`    | relais           | `to`, `from`, `sdp`           |
| `ice`       | relais           | `to`, `from`, `candidate`     |
| `peer-left` | serveur → hôte   | `from`                        |
| `error`     | serveur → client | `code`, `message`             |

## Messages de jeu (DataChannel, binaire)

Header commun :

```
u8   version du protocole
u8   type de message
u16  longueur du payload
...  payload (DataView, little-endian)
```

Canal `reliable` (ordonné) sauf mention contraire. Identifiants réservés dès maintenant :

| id  | Message              | Sens          | Canal      |
| --- | -------------------- | ------------- | ---------- |
| 1   | JOIN                 | client → hôte | reliable   |
| 2   | WELCOME              | hôte → client | reliable   |
| 3   | CHUNK                | hôte → client | reliable   |
| 4   | BLOCK_SET            | les deux      | reliable   |
| 5   | BLOCK_BREAK_PROGRESS | les deux      | reliable   |
| 6   | PLAYER_INPUT         | client → hôte | unreliable |
| 7   | PLAYER_STATE         | hôte → client | unreliable |
| 8   | ENTITY_SPAWN         | hôte → client | reliable   |
| 9   | ENTITY_STATE         | hôte → client | unreliable |
| 10  | ENTITY_REMOVE        | hôte → client | reliable   |
| 11  | INVENTORY            | hôte → client | reliable   |
| 12  | CONTAINER_OPEN       | les deux      | reliable   |
| 13  | CONTAINER_UPDATE     | les deux      | reliable   |
| 14  | CHAT                 | les deux      | reliable   |
| 15  | TIME                 | hôte → client | reliable   |
| 16  | PLAYER_LEAVE         | hôte → client | reliable   |
| 17  | KICK                 | hôte → client | reliable   |

Le payload de chaque message est spécifié en phase 7, avec un test d'encodage/décodage par type.

## Budget de bande passante

Cible : 8 joueurs sur une connexion domestique. Estimation détaillée en phase 7.
