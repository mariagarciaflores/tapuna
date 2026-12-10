# Tareas: Tapuna, i18n extensible, playground y Storybook

Formato: `[ID] [P?] [Historia] Descripción (FR) → archivos`. `[X]` = hecho.

## Fase 1: Setup

- [x] T200 Instalar Storybook aprobado y verificar `npm audit` → `package.json`

## Fase 2: Fundaciones

- [x] T201 `AppProviders` único e inyectable → `src/app/AppProviders.tsx`
- [x] T202 Mover el backend falso a `src/services/fake/` y actualizar los tests

## Fase 3: Historia 1 — Tapuna (P1)

- [x] T210 [US1] Nombre en `messages.app.name`, `index.html` y README (FR-101)

## Fase 4: Historia 2 — Idiomas (P1)

- [x] T220 [US2] Registro de idiomas + `I18nProvider` + persistencia y detección (FR-102, FR-103)
- [x] T221 [US2] `LanguageSelector` oculto con un idioma (FR-104)
- [x] T222 [US2] Fechas relativas con el locale activo (FR-105)
- [x] T223 [P] [US2] Tests con un idioma de prueba inyectado (SC-101) → `src/i18n/I18nProvider.test.tsx`

## Fase 5: Historia 3 — Playground (P1)

- [x] T230 [US3] Datos de ejemplo → `src/playground/seed.ts`
- [x] T231 [US3] Panel de identidad, banner y reinicio → `src/playground/*` (FR-106)
- [x] T232 [US3] Entrada condicional por modo; verificar que el bundle de producción no incluye el playground (SC-103)

## Fase 6: Historia 4 — Storybook (P2)

- [x] T240 [US4] Configuración con providers y alternancia de tema → `.storybook/*` (FR-107)
- [x] T241 [P] [US4] Stories de componentes compartidos y de features
- [x] T242 [US4] Render de todas las stories en Vitest → `src/stories.test.tsx`
- [x] T243 [US4] `build-storybook` en CI (FR-108)

## Fase 7: Pulido

- [x] T250 Actualizar CLAUDE.md, README y quickstart
