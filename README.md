# Tapuna — Live Q&A

Preguntas y respuestas en vivo para charlas y meetups, al estilo Slido, con todas las funciones de pago de Slido habilitadas sin coste.

- **Admins** (login con Google): crean sesiones, las comparten por enlace, código o QR, moderan, banean, marcan favoritas, crean etiquetas, ordenan y configuran todo (moderación, respuestas, límite de caracteres, etiquetas y downvotes). El dueño puede sumar coadmins.
- **Participantes** (sin registro, con identidad anónima automática): preguntan con nombre opcional, editan y eliminan sus preguntas, votan y responden.

**Stack:** React 19 · TypeScript · Vite · MUI · Firebase Auth + Firestore · React Router · Vitest

## Empezar

```bash
npm ci
cp .env.example .env.local   # completa la config de Firebase
npm run dev
```

Guía completa (emuladores, proyecto real, despliegue): [`specs/001-live-qa/quickstart.md`](specs/001-live-qa/quickstart.md)

## Scripts

| Script                                  | Qué hace                                      |
| --------------------------------------- | --------------------------------------------- |
| `npm run dev`                           | Servidor de desarrollo                        |
| `npm run dev:emulators`                 | Emuladores de Auth y Firestore                |
| `npm run lint` / `typecheck` / `format` | Calidad de código                             |
| `npm test`                              | Tests de dominio, componentes y páginas       |
| `npm run test:rules`                    | Tests de `firestore.rules` contra el emulador |
| `npm run build`                         | Build de producción en `dist/`                |

## Spec-Driven Development

El proyecto sigue SDD con la estructura de GitHub Spec Kit:

- Constitución: [`.specify/memory/constitution.md`](.specify/memory/constitution.md)
- Feature actual: [`specs/001-live-qa/`](specs/001-live-qa/): spec, plan, research, data-model, contracts, quickstart, tasks
- Guía para agentes: [`CLAUDE.md`](CLAUDE.md)

## Seguridad

- Permisos aplicados en el servidor con [`firestore.rules`](firestore.rules) y tests positivos y negativos.
- Sin secretos en el repo. La config de Firebase va en `.env.local`.
- 0 vulnerabilidades en `npm audit`.
- Recomendado para producción: Firebase App Check, restricciones de la API key y dominios autorizados (ver `research.md` → R11).
