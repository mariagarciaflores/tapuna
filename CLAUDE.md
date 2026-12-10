# CLAUDE.md — Tapuna (Live Q&A)

App de preguntas y respuestas en vivo, al estilo Slido, con roles **Admin** (Google) y **Participant** (anónimo). Stack: React 19 + TypeScript + Vite + MUI + Firebase (Auth + Firestore).

## Antes de tocar código

1. Lee `.specify/memory/constitution.md`. Sus principios **no se negocian**.
2. Lee la spec de la feature en `specs/<NNN-feature>/` (`spec.md` → `plan.md` → `data-model.md` → `contracts/` → `tasks.md`).
3. Si algo no está en la spec o es ambiguo, **pregunta al usuario. No supongas requisitos.** Registra la respuesta en la sección "Aclaraciones" de `spec.md`.

## Flujo SDD (compatible con GitHub Spec Kit)

| Paso                                      | Qué produce                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| Constitución                              | `.specify/memory/constitution.md`                                        |
| Especificar (qué/por qué, sin tecnología) | `specs/NNN-feature/spec.md` desde `.specify/templates/spec-template.md`  |
| Aclarar                                   | Sección "Aclaraciones" de la spec                                        |
| Planificar (cómo)                         | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` |
| Tareas                                    | `tasks.md` desde `.specify/templates/tasks-template.md`                  |
| Implementar                               | Código + tests, marcando `[X]` en `tasks.md`                             |

Para una feature nueva, crea `specs/002-<nombre>/` y la rama `002-<nombre>`. Si instalas Spec Kit (`specify init --here --ai claude`), sus comandos `/speckit.*` usan esta misma estructura. Ojo: es una herramienta externa, así que pide aprobación antes de instalarla (constitución, principio II).

## Comandos

```bash
npm run dev            # Vite en :5173
npm run dev:emulators  # Emuladores Auth/Firestore (requiere firebase-tools global + Java)
npm run lint           # oxlint
npm run typecheck      # tsc -b
npm test               # Vitest: dominio, componentes e integración de páginas
npm run test:rules     # Tests de firestore.rules en el emulador
npm run build
npm run format
```

**Definición de "hecho":** lint + typecheck + test + build en verde y, si tocaste reglas, `test:rules` también.

## Arquitectura (dónde va cada cosa)

```
src/domain/        Modelos, constantes y lógica PURA (sin React ni Firebase). Siempre con tests.
src/services/      Repositorios (interfaces en types.ts) + implementación Firestore + converters.
src/features/<x>/  Componentes, hooks y páginas por feature.
src/components/    UI genérica reutilizable, sin lógica de negocio.
src/hooks/         Hooks genéricos (useSubscription, useAsyncAction…).
src/theme/         ÚNICO lugar con colores/tipografía/espaciado (tokens.ts).
src/i18n/es.ts     ÚNICO lugar con textos visibles.
src/app/           Router, rutas, layout, composición de providers.
src/test/          Factories, fakes en memoria y helpers de render.
tests/rules/       Tests de seguridad de Firestore.
```

## Reglas de implementación

- **Seguridad:** todo permiso se aplica en `firestore.rules`. La UI solo lo refleja. Cada regla nueva lleva un test positivo y uno negativo en `tests/rules/`.
- **Límites duplicados a propósito:** `src/domain/constants.ts` ↔ `firestore.rules`. Si cambias uno, cambia el otro y `data-model.md`.
- **Datos:** la UI nunca importa `firebase/firestore`. Usa `useRepositories()` y los hooks de `features/sessions/hooks.ts`.
- **Escrituras:** payload explícito con solo los campos que permiten las reglas; fechas con `serverTimestamp()`.
- **Lecturas en tiempo real:** usa `useSubscription` con un `subscribe` memoizado (`useCallback`).
- **Mutaciones desde la UI:** envuélvelas con `useAsyncAction().run()` (estado pending + notificación de error).
- **Estilos:** solo `sx`/tema de MUI. Nada de colores hex en componentes (excepción: el color de cada etiqueta, que es un dato).
- **Textos:** agrégalos a `src/i18n/es.ts`. Nada de strings visibles en los componentes.
- **Contenido de usuarios:** siempre como texto plano. Prohibido `dangerouslySetInnerHTML`.
- **Tipos:** `strict`, sin `any`. Los datos externos se parsean con `src/services/firestore/parsers.ts`.
- **Componentes:** si un patrón aparece dos veces, se extrae. Prefiere slots/render props (ver `QuestionCard`, `QuestionList`).
- **Tests de páginas:** usa `createFakeBackend()` + `createFakeAuthGateway()` + `renderWithProviders()`.

## Dependencias

- Lista aprobada en `specs/001-live-qa/plan.md` → "Dependencias aprobadas".
- **Cualquier paquete nuevo requiere aprobación explícita del usuario.** Explica qué es, por qué hace falta y su nivel de adopción.
- `npm audit` debe quedar en 0. `firebase-tools` no va en `package.json` (ver plan.md).

## Estilo

- Prettier: sin `;`, comillas simples, 100 columnas.
- Comentarios y textos de UI en español (variante latinoamericana, "tú").
- Commits: `tipo(área): descripción`, citando `FR-xxx` o `Txxx` cuando aplique.
