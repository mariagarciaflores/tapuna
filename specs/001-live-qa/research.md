# Investigación (Fase 0): Live Q&A

## R1. Identidad del participante

- **Decisión:** Firebase Anonymous Auth, iniciado automáticamente al entrar a una sesión.
- **Motivo:** da un `uid` verificable en las reglas, así "solo editas/eliminas lo tuyo" se aplica en el servidor. Para el participante no hay fricción.
- **Descartado:** un ID en `localStorage` sin auth, porque cualquiera podría falsificarlo desde la consola y editar preguntas ajenas.
- **Requisito de consola:** habilitar el proveedor **Anónimo** en Firebase Auth.

## R2. Modelo de administración

- **Decisión:** dueño + coadmins por correo, guardados en `sessionAdmins/{sessionId}.adminEmails` (en minúsculas, incluye al dueño).
- **Motivo:** las reglas comparan `request.auth.token.email` (con `email_verified == true` y proveedor `google.com`) contra la lista. Un coadmin puede agregarse antes de haber iniciado sesión alguna vez, porque no hace falta conocer su `uid`.
- **Descartado:** custom claims, porque requieren Admin SDK/Cloud Functions y no hay backend en el MVP.

## R3. Unicidad del código de sesión

- **Decisión:** `sessionCodes/{CODE}` creado en el mismo `writeBatch` que la sesión. Como un `create` sobre un documento existente es un `update`, y las reglas prohíben `update`, la colisión falla de forma atómica y el cliente reintenta con otro código.
- **Alfabeto:** `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (32 símbolos, sin 0/O/1/I). Con 6 caracteres hay ~10⁹ combinaciones.
- **Generación:** `crypto.getRandomValues` (no `Math.random`).
- **Enumeración:** las reglas permiten `get` pero no `list` sobre `sessionCodes`.

## R4. Votos

- **Decisión:** arrays `upvoterIds` / `downvoterIds` en la pregunta. Las reglas verifican con operaciones de conjuntos que la diferencia simétrica entre antes y después sea, como mucho, `{uid}`, y que no haya duplicados.
- **Motivo:** el contador es `array.length`, sin contadores desincronizados ni Cloud Functions. `arrayUnion`/`arrayRemove` son atómicos.
- **Límite:** un documento de Firestore admite 1 MiB, unos 30 000 votos por pregunta. Suficiente para charlas y meetups.
- **Descartado:** una subcolección de votos + contador, porque necesita una transacción y reglas más complejas, o funciones.

## R5. Respuestas

- **Decisión:** colección plana `sessions/{id}/replies` con `questionId`. Una sola suscripción por sesión, agrupada en el cliente.
- **Trade-off:** las respuestas de una pregunta eliminada quedan huérfanas (no se muestran). Se acepta en el MVP. Limpiarlas requeriría Cloud Functions.

## R6. Visibilidad con moderación

- Las reglas de Firestore **no son filtros**: la consulta debe garantizar que solo pide lo permitido.
- El participante usa dos consultas: `status == 'approved'` y `authorId == uid`, y el cliente las une.
- Los admins consultan toda la colección (las reglas permiten leer todo a quien es admin de la sesión).

## R7. Ordenamiento y filtros

- **Decisión:** en el cliente, con estrategias puras (`recent`, `oldest`, `popular`) y filtros componibles (estado, favoritas, etiqueta).
- **Motivo:** no se necesitan índices compuestos, el cambio es instantáneo y se testea sin Firebase.

## R8. Timestamps

- Se escriben con `serverTimestamp()` y las reglas exigen `== request.time`, así el cliente no puede falsificar fechas.
- Los converters leen con `serverTimestamps: 'estimate'`, para que un documento recién escrito no tenga la fecha en `null`.

## R9. Lint

- La plantilla oficial actual de Vite (`create-vite` 9, react-ts) trae **oxlint** en vez de ESLint, y TypeScript 7. Se respeta la plantilla oficial para no agregar paquetes extra.

## R10. Firebase CLI

- `firebase-tools` trae advertencias transitivas de `npm audit`, así que se usa como herramienta global y no como dependencia del proyecto. Ver plan.md.

## R11. Seguridad adicional recomendada (fuera del MVP)

- **Firebase App Check** (reCAPTCHA Enterprise) para mitigar el abuso por bots en sesiones públicas.
- **Restricciones de la API key** en Google Cloud Console (referrers HTTP permitidos).
- **Dominios autorizados** en Firebase Auth: solo los de producción y `localhost`.
