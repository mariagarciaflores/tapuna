# Modelo de datos (Fase 1): Live Q&A

Los tipos TypeScript equivalentes viven en `src/domain/models.ts`. Las restricciones de esta tabla se validan en `firestore.rules` y se reflejan en `src/domain/constants.ts`.

## Diagrama

```
sessions/{sessionId}
 ├── questions/{questionId}
 ├── labels/{labelId}
 └── replies/{replyId}
sessionAdmins/{sessionId}      (1:1 con sessions)
sessionCodes/{CODE}            (1:1 con sessions)
```

## `sessions/{sessionId}`

| Campo       | Tipo                    | Reglas                           |
| ----------- | ----------------------- | -------------------------------- |
| title       | string                  | 1–120                            |
| description | string                  | 0–500                            |
| code        | string                  | `^[A-HJ-NP-Z2-9]{6}$`, inmutable |
| ownerId     | string                  | `uid` del creador, inmutable     |
| settings    | map (`SessionSettings`) | ver abajo                        |
| createdAt   | timestamp               | `request.time`, inmutable        |

**SessionSettings**

| Campo          | Tipo | Default | Reglas  |
| -------------- | ---- | ------- | ------- |
| moderation     | bool | false   |         |
| replies        | bool | false   |         |
| characterLimit | int  | 160     | 20–1000 |
| labels         | bool | false   |         |
| downvotes      | bool | false   |         |

## `sessionAdmins/{sessionId}`

| Campo       | Tipo     | Reglas                                         |
| ----------- | -------- | ---------------------------------------------- |
| ownerId     | string   | inmutable                                      |
| ownerEmail  | string   | inmutable, minúsculas                          |
| adminEmails | string[] | 1–20, incluye siempre `ownerEmail`, minúsculas |

## `sessionCodes/{CODE}`

| Campo     | Tipo   |
| --------- | ------ |
| sessionId | string |

## `sessions/{sessionId}/questions/{questionId}`

| Campo        | Tipo                                | Quién lo escribe           | Reglas                                      |
| ------------ | ----------------------------------- | -------------------------- | ------------------------------------------- |
| text         | string                              | autor                      | 1–`characterLimit`                          |
| authorId     | string                              | autor (create)             | `== uid`, inmutable                         |
| authorName   | string \| null                      | autor                      | ≤ 50                                        |
| status       | `pending` \| `approved` \| `banned` | sistema/admin              | create: según `moderation`                  |
| isFavorite   | bool                                | admin                      |                                             |
| labelIds     | string[]                            | admin                      | ≤ 10                                        |
| upvoterIds   | string[]                            | cada votante (solo su uid) | sin duplicados                              |
| downvoterIds | string[]                            | cada votante (solo su uid) | sin duplicados; agregar solo si `downvotes` |
| isEdited     | bool                                | autor                      |                                             |
| createdAt    | timestamp                           | create                     | `request.time`                              |
| updatedAt    | timestamp                           | toda escritura salvo votos | `request.time`                              |

**Transiciones de estado**

```
create ──(moderation on)──► pending ──admin aprueba──► approved
   └────(moderation off)──► approved ──admin banea──► banned ──admin restaura──► approved
approved ──autor edita con moderation on──► pending
```

## `sessions/{sessionId}/labels/{labelId}`

| Campo     | Tipo      | Reglas                    |
| --------- | --------- | ------------------------- |
| name      | string    | 1–30                      |
| color     | string    | `^#[0-9a-fA-F]{6}$`       |
| createdAt | timestamp | `request.time`, inmutable |

## `sessions/{sessionId}/replies/{replyId}`

| Campo      | Tipo           | Reglas                                         |
| ---------- | -------------- | ---------------------------------------------- |
| questionId | string         | la pregunta existe y está `approved`           |
| text       | string         | 1–`characterLimit`                             |
| authorId   | string         | `== uid`                                       |
| authorName | string \| null | ≤ 50                                           |
| isAdmin    | bool           | `== isSessionAdmin()` (no se puede falsificar) |
| createdAt  | timestamp      | `request.time`                                 |

## Índices

No se necesitan índices compuestos: todas las consultas usan un solo campo (`status ==`, `authorId ==`, `labelIds array-contains`, `adminEmails array-contains`). `firestore.indexes.json` queda vacío a propósito.
