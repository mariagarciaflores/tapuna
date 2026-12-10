# Constitución del proyecto Live Q&A

> Principios no negociables. Todo `spec.md`, `plan.md` y `tasks.md` debe cumplirlos.
> Si un cambio necesita romper un principio, primero se enmienda este documento (ver "Gobernanza").

**Versión:** 1.0.1 · **Ratificada:** 2026-12-10 · **Última enmienda:** 2026-12-10 (stack: Storybook aprobado; textos por idioma en `src/i18n/locales/`)

## Principios

### I. La spec manda (Spec-Driven Development)

- Ningún comportamiento se implementa sin estar descrito en `specs/<NNN-feature>/spec.md`.
- El flujo es siempre: **constitución → spec → (aclaraciones) → plan → tasks → implementación**.
- Si al implementar aparece una ambigüedad, se registra en la sección "Aclaraciones" de la spec y se pregunta al responsable del producto. **No se suponen requisitos.**
- Los IDs de requisitos (`FR-xxx`) se referencian en tasks, commits y tests.

### II. Seguridad primero

- Toda regla de negocio que afecte permisos se aplica en **`firestore.rules`**. La UI solo refleja permisos, nunca los garantiza.
- Cada regla de Firestore tiene al menos un test positivo y uno negativo en `tests/rules/`.
- Nada de secretos en el repo. La config de Firebase vive en `.env.local` (no se versiona).
- Solo se usan paquetes ampliamente adoptados y mantenidos. **Cualquier paquete nuevo fuera de la lista aprobada en `plan.md` requiere aprobación explícita del responsable.**
- `npm audit` del proyecto debe quedar en 0 vulnerabilidades.
- Nunca se usa `dangerouslySetInnerHTML` ni se interpreta HTML/Markdown de usuarios: todo texto de usuario se renderiza como texto plano.

### III. Tipado estricto

- TypeScript en modo `strict`. Prohibido `any` (usar `unknown` y estrechar).
- Los modelos de dominio viven en `src/domain/` y son la única fuente de verdad de los tipos.
- Los datos de Firestore entran y salen por _converters_ tipados (`FirestoreDataConverter`).

### IV. Arquitectura basada en componentes y DRY

- Organización por _features_ (`src/features/<feature>`) + componentes compartidos (`src/components`).
- Los componentes de presentación no hablan con Firebase: reciben datos y callbacks por props.
- El acceso a datos pasa por **repositorios** (patrón Repository) inyectados por contexto, para poder reemplazarlos en tests.
- Lógica pura (ordenamiento, filtros, votos, validación) en funciones puras testeadas, sin dependencias de React ni Firebase.
- Si un patrón de UI se repite dos veces, se extrae a un componente reutilizable.

### V. Tema centralizado

- Colores, tipografía, radios y espacios se definen **solo** en `src/theme/tokens.ts`.
- Los componentes usan el tema de MUI (`theme.palette.*`, `sx`), nunca colores hardcodeados.
- Cambiar el aspecto visual de la app debe requerir tocar únicamente `src/theme/`.

### VI. Textos centralizados

- Todo texto visible al usuario vive en los archivos de idioma de `src/i18n/locales/` (hoy solo `es.ts`). Ningún string de UI hardcodeado en componentes.

### VII. Calidad verificable

- Antes de cerrar una tarea: `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en verde.
- Los cambios de reglas además requieren `npm run test:rules` en verde.

## Stack aprobado

React 19 · TypeScript · Vite · MUI · Firebase (Auth + Firestore) · React Router · Vitest + Testing Library · Storybook.
Ver la lista exacta de paquetes en `specs/001-live-qa/plan.md` y `specs/002-dx-playground-i18n/plan.md` → "Dependencias aprobadas".

## Gobernanza

- Esta constitución prevalece sobre cualquier otra práctica.
- Las enmiendas requieren: descripción del cambio, motivo, impacto en specs existentes y aumento de versión (semver: MAJOR = se elimina/redefine un principio, MINOR = se añade uno, PATCH = redacción).
- Cada `plan.md` incluye una sección "Chequeo de constitución" que debe pasar antes de generar tareas.
