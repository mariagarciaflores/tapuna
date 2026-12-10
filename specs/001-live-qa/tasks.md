# Tareas: Live Q&A (MVP)

**Entrada:** `specs/001-live-qa/` · **Prerrequisitos:** plan.md, spec.md, data-model.md, contracts/

Formato: `[ID] [P?] [Historia] Descripción (FR) → archivos`. `[X]` = hecho.

## Fase 1: Setup

- [x] T001 Plantilla oficial Vite react-ts + TS strict + alias `@/` → `vite.config.ts`, `tsconfig.*.json`
- [x] T002 [P] Dependencias aprobadas (plan.md) y `npm audit` en 0 → `package.json`
- [x] T003 [P] Prettier, oxlint, Vitest (unidad + reglas) → `.prettierrc.json`, `vitest*.config.ts`
- [x] T004 [P] Firebase: `firebase.json` (emuladores, hosting, headers), `.env.example`, `firestore.indexes.json`

## Fase 2: Fundaciones (bloquea las historias)

- [x] T010 Modelos y constantes de dominio → `src/domain/models.ts`, `constants.ts`
- [x] T011 [P] Lógica pura: settings, validación, código, votos, orden, filtros, tiempo → `src/domain/*`
- [x] T012 [P] Tema por tokens + modo claro/oscuro (FR-064) → `src/theme/*`
- [x] T013 [P] Textos centralizados (FR-062) → `src/i18n/*`
- [x] T014 Config tipada + Firebase singleton → `src/config/*`
- [x] T015 Converters y parsers defensivos → `src/services/firestore/*`
- [x] T016 Interfaces de repositorio + implementación Firestore + provider (DI) → `src/services/repositories/*`
- [x] T017 Reglas de Firestore según el contrato (FR-061) → `firestore.rules`
- [x] T018 Componentes compartidos: PageContainer, EmptyState, LoadingState, ConfirmDialog, CharacterCountedTextField, MessageForm, ActionsMenu, SettingRow, CopyField, ErrorBoundary, notificaciones → `src/components/*`
- [x] T019 Hooks genéricos: `useSubscription`, `useAsyncAction`, `useLocalStorageState` → `src/hooks/*`
- [x] T020 Router con code splitting + layout → `src/app/*`

## Fase 3: Historia 1 — Crear y compartir sesión (P1) 🎯

- [x] T030 [US1] Gateway de auth + AuthProvider (Google) (FR-001) → `src/services/auth/*`, `src/features/auth/*`
- [x] T031 [US1] Login + guarda de ruta + safe redirect → `LoginPage`, `RequireGoogleUser`
- [x] T032 [US1] Crear sesión atómica (sesión + admins + código) con reintento ante colisión (FR-010, FR-011)
- [x] T033 [US1] Panel "Mis sesiones" (FR-013) → `AdminDashboardPage`, `SessionCard`
- [x] T034 [US1] Compartir: enlace, código, QR descargable (FR-012) → `ShareSessionDialog`

## Fase 4: Historia 2 — Entrar y preguntar (P1) 🎯

- [x] T040 [US2] Identidad anónima automática (FR-002) → `AuthProvider.ensureParticipant`
- [x] T041 [US2] Portada con unión por código → `HomePage`
- [x] T042 [US2] Página del participante + composer con nombre opcional (FR-020, FR-021, FR-024)
- [x] T043 [P] [US2] Tests de integración → `ParticipantSessionPage.test.tsx`

## Fase 5: Historia 3 — Gestionar sus preguntas (P1)

- [x] T050 [US3] Editar/eliminar propias; vuelve a revisión con moderación (FR-022, FR-023) → `EditQuestionDialog`, menú ⋮

## Fase 6: Historia 4 — Votos (P2)

- [x] T060 [US4] `planVote` + `arrayUnion`/`arrayRemove` + `VoteButtons` (FR-030, FR-031)

## Fase 7: Historia 5 — Respuestas (P2)

- [x] T070 [US5] Sección colapsable, insignia de admin, borrar propias/admin (FR-040 – FR-042) → `src/features/replies/*`

## Fase 8: Historia 6 — Moderar y organizar (P1)

- [x] T080 [US6] Pestañas por estado, aprobar/banear/restaurar (FR-050, FR-051)
- [x] T081 [US6] Favoritas + filtro (FR-052)
- [x] T082 [US6] Gestor de etiquetas, asignación y filtro (FR-053, FR-054) → `src/features/labels/*`
- [x] T083 [US6] Orden por fecha y popularidad (FR-055)
- [x] T084 [P] [US6] Tests de integración → `AdminSessionPage.test.tsx`

## Fase 9: Historia 7 — Ajustes (P1)

- [x] T090 [US7] Panel de ajustes estilo Slido con todo habilitado (FR-014) → `SessionSettingsDrawer`

## Fase 10: Historia 8 — Coadmins (P2)

- [x] T100 [US8] Gestión de coadmins solo para el dueño (FR-015) → `CoAdminsPanel`

## Fase 11: Pulido y transversales

- [x] T110 Tests de reglas: positivos y negativos para cada colección (SC-003) → `tests/rules/firestore.rules.test.ts`
- [x] T111 CI: lint, typecheck, tests, build, audit y reglas → `.github/workflows/ci.yml`
- [x] T112 Documentación: quickstart, CLAUDE.md, README
- [ ] T113 Ejecutar `npm run test:rules` en verde localmente o en CI (requiere Java + Firebase CLI)
- [ ] T114 Confirmar las suposiciones pendientes de spec.md → "Aclaraciones"

## Dependencias

Fase 1 → Fase 2 → (Fases 3–10, en orden de prioridad P1 → P2) → Fase 11.
Las historias 2–5 dependen de la 1 solo para tener una sesión creada; se pueden probar con datos sembrados.
