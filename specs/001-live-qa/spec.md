# Especificación de feature: Live Q&A (MVP)

**Rama:** `001-live-qa` · **Creada:** 2026-12-10 · **Estado:** Aprobada para implementación
**Entrada:** "Una aplicación muy parecida a Slido (preguntas en vivo) con dos roles: Admin y Participant."

## Roles

| Rol               | Cómo entra                                                                  | Qué hace                                                                        |
| ----------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Admin (dueño)** | Inicia sesión con Google                                                    | Crea sesiones; administra todo de las sesiones que creó, incluidos los coadmins |
| **Coadmin**       | Inicia sesión con Google y su correo fue agregado por el dueño              | Lo mismo que el dueño, salvo gestionar coadmins                                 |
| **Participante**  | Abre el enlace o escanea el QR (o escribe el código). No hace login visible | Pregunta, edita y elimina sus preguntas, vota y responde                        |

> "Admin" en esta spec se refiere a dueño **o** coadmin, salvo que se indique lo contrario.

## Escenarios de usuario y pruebas

### Historia 1 — El admin crea una sesión y la comparte (P1) 🎯

Un organizador de una charla o meetup inicia sesión con Google, crea una sesión con título y descripción opcional, y obtiene un enlace, un código corto y un QR para compartirlos con la audiencia.

**Prueba independiente:** crear una sesión y abrir el enlace en otro navegador para verificar que el participante entra.

**Escenarios de aceptación:**

1. **Dado** un visitante sin sesión iniciada, **cuando** intenta abrir el panel de admin, **entonces** se le pide iniciar sesión con Google.
2. **Dado** un admin autenticado, **cuando** crea una sesión con título "Angular Meetup", **entonces** la sesión aparece en su panel con un código de 6 caracteres, un enlace y un QR.
3. **Dado** un admin, **cuando** abre "Compartir", **entonces** puede copiar el enlace y ver/descargar el QR.

### Historia 2 — El participante entra y pregunta (P1) 🎯

Un asistente escanea el QR (o abre el enlace o escribe el código) y entra sin registrarse. Escribe una pregunta, opcionalmente con su nombre, y la ve en la lista.

**Escenarios de aceptación:**

1. **Dado** un enlace válido, **cuando** el participante lo abre, **entonces** ve el título de la sesión y la caja para preguntar, sin login visible.
2. **Dado** un código válido escrito en la portada, **cuando** el participante lo envía, **entonces** entra a la sesión correspondiente.
3. **Dado** un código inexistente, **cuando** lo envía, **entonces** ve un mensaje de error claro.
4. **Dado** que dejó el nombre vacío, **cuando** envía una pregunta, **entonces** aparece como "Anónimo".
5. **Dado** un límite de 160 caracteres, **cuando** escribe 161, **entonces** no puede enviar y ve el contador en rojo.

### Historia 3 — El participante gestiona sus propias preguntas (P1)

**Escenarios de aceptación:**

1. **Dado** una pregunta propia, **cuando** la edita, **entonces** se actualiza y se marca como "editada".
2. **Dado** una pregunta propia, **cuando** la elimina y confirma, **entonces** desaparece para todos.
3. **Dado** una pregunta ajena, **entonces** no ve opciones para editarla ni eliminarla, y el servidor rechaza cualquier intento.
4. **Dado** que la moderación está activa, **cuando** edita una pregunta ya publicada, **entonces** vuelve a "En revisión".
5. **Dado** una pregunta baneada, **entonces** su autor ya no puede editarla.

### Historia 4 — Votos (P2)

**Escenarios de aceptación:**

1. **Dado** una pregunta publicada, **cuando** el participante da "me gusta", **entonces** el contador sube en 1; si vuelve a pulsar, se retira el voto.
2. **Dado** que los downvotes están desactivados, **entonces** no se muestra el botón de "no me gusta" y el servidor rechaza nuevos downvotes.
3. Un participante no puede tener a la vez un upvote y un downvote en la misma pregunta.

### Historia 5 — Respuestas entre participantes (P2)

**Escenarios de aceptación:**

1. **Dado** que las respuestas están activas, **cuando** el participante despliega una pregunta, **entonces** ve las respuestas y una caja para responder.
2. Las respuestas están **colapsadas** por defecto y muestran su cantidad.
3. **Dado** que las respuestas están desactivadas, **entonces** no se puede responder (UI oculta + servidor rechaza). Las existentes siguen visibles.
4. Las respuestas del admin muestran una insignia "Admin".
5. Un participante puede eliminar sus propias respuestas; el admin puede eliminar cualquiera.

### Historia 6 — El admin modera y organiza (P1)

**Escenarios de aceptación:**

1. **Dado** una pregunta, **cuando** el admin la banea, **entonces** desaparece para los participantes y aparece en la pestaña "Baneadas", desde donde puede restaurarse.
2. **Dado** una pregunta, **cuando** el admin la marca como favorita, **entonces** puede filtrar "Solo favoritas".
3. **Dado** que las etiquetas están activas, **cuando** el admin crea la etiqueta "Frontend" y la asigna, **entonces** puede filtrar por ella y los participantes la ven en la pregunta.
4. **Dado** un listado, **cuando** el admin elige ordenar por "Más recientes" o "Más antiguas", **entonces** las preguntas se ordenan por fecha de creación. También existe "Más populares".
5. **Dado** que la moderación está activa, **cuando** llega una pregunta nueva, **entonces** queda en "En revisión" (visible solo para admins y su autor) hasta que un admin la apruebe o la banee.

### Historia 7 — Ajustes de la sesión, sin funciones de pago (P1)

El admin puede activar/desactivar y editar todo lo que en Slido es de pago:

| Ajuste                                          | Tipo           | Valor por defecto |
| ----------------------------------------------- | -------------- | ----------------- |
| Moderación (revisar preguntas entrantes)        | on/off         | off               |
| Respuestas (los participantes pueden responder) | on/off         | off               |
| Límite de caracteres                            | número 20–1000 | 160               |
| Etiquetas                                       | on/off         | off               |
| Downvotes (los upvotes siempre están activos)   | on/off         | off               |

Además puede editar título y descripción.

**Escenarios de aceptación:**

1. **Dado** el panel de ajustes, **cuando** el admin cambia un ajuste, **entonces** se aplica en tiempo real a todos los participantes conectados.
2. **Dado** un límite fuera de 20–1000, **entonces** no se guarda y se muestra el error.

### Historia 8 — Coadmins (P2)

**Escenarios de aceptación:**

1. **Dado** el dueño de la sesión, **cuando** agrega el correo `ana@gmail.com`, **entonces** Ana, al iniciar sesión con Google, ve la sesión en su panel y puede administrarla.
2. **Dado** un coadmin, **entonces** no puede agregar ni quitar coadmins.
3. **Dado** el dueño, **cuando** quita a un coadmin, **entonces** este pierde el acceso inmediatamente.
4. El dueño no puede quitarse a sí mismo.

### Casos borde

- La sesión del enlace no existe → pantalla "Sesión no encontrada".
- Un usuario de Google sin permisos abre `/admin/sessions/:id` → "No tienes acceso a esta sesión".
- El participante borra el almacenamiento del navegador → pierde la autoría de sus preguntas anteriores (es otra identidad anónima). Aceptado.
- El participante inicia sesión con Google en el mismo navegador → pasa a ser otra identidad. Aceptado.
- Colisión de código de sesión → se reintenta con otro código automáticamente.
- Se elimina una etiqueta → se quita de todas las preguntas que la tenían.
- Se elimina una pregunta → sus respuestas dejan de mostrarse (pueden quedar huérfanas en la base).

## Requisitos

### Requisitos funcionales

**Autenticación e identidad**

- **FR-001**: Los admins DEBEN autenticarse con Google (Firebase Auth).
- **FR-002**: Los participantes DEBEN recibir una identidad anónima automática e invisible (Firebase Anonymous Auth) para poder ser dueños de sus preguntas.
- **FR-003**: Cualquier cuenta de Google con correo verificado PUEDE crear sesiones.

**Sesiones**

- **FR-010**: El admin DEBE poder crear una sesión con título (1–120 caracteres) y descripción opcional (≤ 500).
- **FR-011**: Cada sesión DEBE tener un código único de 6 caracteres sin caracteres ambiguos (sin 0/O/1/I).
- **FR-012**: El admin DEBE poder compartir enlace, código y QR.
- **FR-013**: El admin DEBE ver en su panel las sesiones donde es dueño o coadmin.
- **FR-014**: El admin DEBE poder editar título, descripción y ajustes (Historia 7).
- **FR-015**: El dueño DEBE poder agregar/quitar coadmins por correo (máx. 20 admins por sesión).

**Preguntas**

- **FR-020**: El participante DEBE poder publicar preguntas respetando el límite de caracteres.
- **FR-021**: El participante PUEDE indicar un nombre opcional (≤ 50 caracteres); si no, se muestra "Anónimo".
- **FR-022**: El participante DEBE poder editar y eliminar solo sus preguntas.
- **FR-023**: Con moderación activa, las preguntas nuevas y las editadas DEBEN quedar "En revisión".
- **FR-024**: Los participantes DEBEN ver solo preguntas publicadas, más las suyas en revisión.
- **FR-025**: El participante DEBE poder ordenar por "Más populares" y "Más recientes".

**Votos**

- **FR-030**: Upvotes siempre activos; un voto por persona y pregunta, retirable.
- **FR-031**: Downvotes solo si el ajuste está activo; exclusivos con el upvote.

**Respuestas**

- **FR-040**: Si el ajuste está activo, cualquier usuario DEBE poder responder preguntas publicadas.
- **FR-041**: Las respuestas DEBEN mostrarse en una sección colapsable con contador.
- **FR-042**: Autor y admins PUEDEN eliminar respuestas.

**Moderación y organización (admin)**

- **FR-050**: El admin DEBE poder banear y restaurar preguntas.
- **FR-051**: El admin DEBE poder aprobar preguntas en revisión.
- **FR-052**: El admin DEBE poder marcar/desmarcar favoritas y filtrar por ellas.
- **FR-053**: El admin DEBE poder crear, renombrar, recolorear y eliminar etiquetas (nombre 1–30 caracteres).
- **FR-054**: El admin DEBE poder asignar hasta 10 etiquetas por pregunta y filtrar por etiqueta.
- **FR-055**: El admin DEBE poder ordenar por fecha (más recientes / más antiguas) y por popularidad.

**Transversales**

- **FR-060**: Todo cambio DEBE reflejarse en tiempo real en todos los clientes.
- **FR-061**: Todos los permisos DEBEN aplicarse en el servidor (reglas de seguridad), no solo en la UI.
- **FR-062**: La interfaz DEBE estar en español, con textos centralizados.
- **FR-063**: La interfaz DEBE ser usable en móvil (los participantes entran desde el teléfono).
- **FR-064**: El tema visual (claro/oscuro, colores) DEBE poder cambiarse desde un único lugar.

### Entidades clave

- **Sesión**: charla o evento. Título, descripción, código, dueño, ajustes.
- **Admins de sesión**: dueño + lista de correos con permisos de admin.
- **Código de sesión**: relaciona un código corto con su sesión.
- **Pregunta**: texto, autor, nombre opcional, estado (en revisión / publicada / baneada), favorita, etiquetas, votos.
- **Etiqueta**: nombre y color, por sesión.
- **Respuesta**: texto y autor, asociada a una pregunta.

## Criterios de éxito

- **SC-001**: Un participante entra a una sesión desde el QR y publica su primera pregunta en menos de 30 segundos.
- **SC-002**: Una pregunta nueva aparece en los demás clientes en menos de 2 segundos.
- **SC-003**: El 100 % de las reglas de permisos tienen tests positivos y negativos en verde.
- **SC-004**: `npm audit` reporta 0 vulnerabilidades en las dependencias del proyecto.

## Fuera de alcance (MVP)

Pantalla de proyección, encuestas, cerrar/archivar sesiones, eliminar sesiones, exportar preguntas, idioma inglés y analítica.

## Aclaraciones

### Sesión 2026-12-10

- P: ¿Cómo se identifica al participante de forma segura? → R: Firebase Anonymous Auth (invisible).
- P: ¿Quién puede ser admin? → R: Dueño + coadmins por sesión; cualquier cuenta de Google puede crear sesiones.
- P: ¿Enfoque SDD? → R: Estructura compatible con GitHub Spec Kit.
- P: ¿Dónde vive el código? → R: Repositorio en GitHub de `mariagarciaflores`.
- P: ¿Nombre del participante? → _Sin respuesta; se asumió_ nombre opcional, como en Slido. **Pendiente de confirmar.**
- P: ¿Idioma? → _Sin respuesta; se asumió_ solo español con textos centralizados. **Pendiente de confirmar.**
- P: ¿Extras? → _Sin respuesta; se asumieron_ Firebase Emulators, Vitest (lógica + reglas) y CI. **Pendiente de confirmar.**
- P: ¿Votos? → Según la captura de Slido: upvotes siempre activos, downvotes configurables.
