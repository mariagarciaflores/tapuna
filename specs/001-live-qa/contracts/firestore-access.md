# Contrato de acceso a Firestore

Matriz de permisos que **debe** implementar `firestore.rules` y que verifican los tests de `tests/rules/`.

Leyenda: **P** = participante (anónimo u otro usuario autenticado), **Au** = autor del documento, **A** = admin de la sesión (dueño o coadmin, Google con correo verificado), **D** = dueño, **G** = cualquier usuario de Google verificado, **∅** = nadie.

| Colección       | get/list                              | create                                                        | update                                                                                                                                                                                                                            | delete |
| --------------- | ------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `sessions`      | P                                     | G (como dueño, en batch con `sessionAdmins` y `sessionCodes`) | A: solo `title`, `description`, `settings`                                                                                                                                                                                        | ∅      |
| `sessionAdmins` | A                                     | G (en batch con la sesión)                                    | D: solo `adminEmails` (debe incluir al dueño)                                                                                                                                                                                     | ∅      |
| `sessionCodes`  | get: P · list: ∅                      | G (en batch con la sesión)                                    | ∅                                                                                                                                                                                                                                 | ∅      |
| `questions`     | `approved`: P · propia: Au · todas: A | P (validado, ver data-model)                                  | Au: `text`, `authorName`, `isEdited`, `status`(→pending con moderación), `updatedAt`, si no está baneada · A: `status`, `isFavorite`, `labelIds`, `updatedAt` · P: solo su uid en `upvoterIds`/`downvoterIds`, solo en `approved` | Au     |
| `labels`        | P                                     | A                                                             | A                                                                                                                                                                                                                                 | A      |
| `replies`       | P                                     | P, si `settings.replies` y la pregunta está `approved`        | ∅                                                                                                                                                                                                                                 | Au, A  |

Cualquier ruta no listada: **denegada**.

## Consultas que hace el cliente

| Pantalla         | Consulta                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| Panel admin      | `sessionAdmins` where `adminEmails array-contains <email>` → `getDoc` de cada `sessions/{id}`   |
| Portada (código) | `getDoc(sessionCodes/{CODE})`                                                                   |
| Participante     | `questions where status == 'approved'` + `questions where authorId == uid`; `labels`; `replies` |
| Admin de sesión  | `questions` (todas); `labels`; `replies`; `sessionAdmins/{id}`                                  |
