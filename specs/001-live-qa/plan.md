# Plan de implementación: Live Q&A (MVP)

**Rama:** `001-live-qa` · **Fecha:** 2026-12-10 · **Spec:** [spec.md](./spec.md)

## Resumen

SPA en React + TypeScript que usa Firebase Auth (Google para admins y Anonymous para participantes) y Cloud Firestore con listeners en tiempo real. No hay backend propio: **todas las reglas de permisos y de validación viven en `firestore.rules`** y se prueban contra el emulador. La UI usa MUI con un tema centralizado.

## Contexto técnico

- **Lenguaje/Versión:** TypeScript 7 (strict), Node 22+
- **Build:** Vite 8 (plantilla oficial `create-vite` react-ts)
- **UI:** React 19 + MUI 9 (Emotion)
- **Ruteo:** React Router 8 (modo data, `createBrowserRouter`)
- **Backend:** Firebase Auth + Cloud Firestore (SDK modular v13)
- **Testing:** Vitest 5 + Testing Library (unidad/componentes) · `@firebase/rules-unit-testing` + emulador (reglas)
- **Lint/Formato:** oxlint (incluido en la plantilla oficial de Vite) + Prettier
- **Plataforma:** navegadores modernos, mobile-first para participantes
- **Restricciones:** sin servidor propio (sin Cloud Functions en el MVP), 0 vulnerabilidades en `npm audit`

## Chequeo de constitución

| Principio                | ¿Cumple? | Notas                                                                          |
| ------------------------ | -------- | ------------------------------------------------------------------------------ |
| I. La spec manda         | ✅       | Todos los FR están trazados en `tasks.md`                                      |
| II. Seguridad primero    | ✅       | Reglas con tests positivos y negativos; sin secretos; paquetes aprobados abajo |
| III. Tipado estricto     | ✅       | `strict` + converters tipados                                                  |
| IV. Componentes y DRY    | ✅       | Features + componentes compartidos + repositorios inyectados                   |
| V. Tema centralizado     | ✅       | `src/theme/tokens.ts`                                                          |
| VI. Textos centralizados | ✅       | `src/i18n/es.ts`                                                               |
| VII. Calidad verificable | ✅       | Scripts `lint`, `typecheck`, `test`, `test:rules`, `build` + CI                |

## Decisiones de arquitectura

Detalle y alternativas descartadas en [research.md](./research.md).

1. **Sin backend propio.** Firestore + reglas cubren todos los casos del MVP.
2. **Identidad del participante** con Anonymous Auth, para que las reglas validen `authorId == request.auth.uid`.
3. **Admins en un documento aparte** (`sessionAdmins/{sessionId}`), para no exponer los correos de los coadmins a los participantes.
4. **Código de sesión como ID de documento** (`sessionCodes/{code}`): la unicidad la garantiza Firestore de forma atómica en el batch de creación.
5. **Votos como arrays de UIDs** dentro de la pregunta (`upvoterIds`, `downvoterIds`): las reglas verifican que cada usuario solo agregue o quite **su propio** UID. Se escribe con `arrayUnion`/`arrayRemove`, así no hay condiciones de carrera.
6. **Respuestas en una colección plana por sesión** (`sessions/{id}/replies`): una sola suscripción da los contadores de todas las preguntas.
7. **Ordenamiento y filtros en el cliente** (patrón Strategy): no hacen falta índices compuestos y el volumen por sesión es pequeño.

## Patrones de diseño

| Patrón                         | Dónde                                                 | Para qué                                             |
| ------------------------------ | ----------------------------------------------------- | ---------------------------------------------------- |
| Repository                     | `src/services/repositories/*`                         | Aislar Firestore de la UI; fácil de simular en tests |
| Dependency Injection (Context) | `RepositoriesProvider`                                | Inyectar repositorios reales o falsos                |
| Adapter / Converter            | `src/services/firestore/converters.ts`                | Mapear Firestore ↔ dominio de forma tipada           |
| Strategy                       | `src/domain/questionSorting.ts`, `questionFilters.ts` | Ordenamientos y filtros intercambiables              |
| Factory                        | `createDefaultSettings()`, `createAppTheme()`         | Valores por defecto y temas consistentes             |
| Provider                       | `AuthProvider`, `ThemeModeProvider`                   | Estado global mínimo                                 |
| Composition / Slots            | `QuestionCard` (`actions`, `footer`)                  | La misma tarjeta para admin y participante           |
| Custom hooks                   | `useFirestoreSubscription`                            | DRY en todas las suscripciones en tiempo real        |

## Estructura del proyecto

```
src/
├── app/                 # App, router, providers raíz
├── components/          # UI compartida y genérica (sin lógica de negocio)
├── config/              # env tipado + inicialización de Firebase
├── domain/              # Modelos, constantes y lógica pura (testeada)
├── features/
│   ├── auth/            # AuthProvider, login, guardas
│   ├── sessions/        # portada, panel admin, crear, compartir/QR
│   ├── settings/        # ajustes de sesión y coadmins
│   ├── questions/       # composer, tarjeta, lista, votos, toolbar
│   ├── replies/         # sección colapsable de respuestas
│   ├── labels/          # chips, gestor y selector de etiquetas
│   ├── participant/     # página del participante
│   └── admin/           # página de administración de una sesión
├── hooks/               # hooks genéricos
├── i18n/                # textos (es.ts)
├── services/            # repositorios + converters de Firestore
└── theme/               # tokens + createAppTheme + provider
tests/rules/             # tests de firestore.rules (emulador)
firestore.rules · firestore.indexes.json · firebase.json
```

## Dependencias aprobadas

Todas son paquetes oficiales o de uso masivo. **Agregar cualquier otro requiere aprobación explícita.**

| Paquete                                                                                       | Tipo | Motivo                                              |
| --------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------- |
| react, react-dom                                                                              | prod | UI                                                  |
| @mui/material, @mui/icons-material, @emotion/react, @emotion/styled                           | prod | Sistema de diseño                                   |
| firebase                                                                                      | prod | SDK oficial de Google                               |
| react-router                                                                                  | prod | Ruteo                                               |
| qrcode.react                                                                                  | prod | QR de la sesión (librería de QR más usada en React) |
| vite, @vitejs/plugin-react, typescript, @types/*                                              | dev  | Plantilla oficial de Vite                           |
| oxlint                                                                                        | dev  | Linter de la plantilla oficial de Vite              |
| prettier                                                                                      | dev  | Formato                                             |
| vitest, jsdom, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event | dev  | Tests                                               |
| @firebase/rules-unit-testing                                                                  | dev  | Tests de reglas (oficial de Firebase)               |

**Firebase CLI (`firebase-tools`)**: **no** se instala como dependencia del proyecto, porque su árbol de dependencias trae advertencias transitivas de `npm audit` (moderadas y una alta, en paquetes internos del CLI). Se usa como herramienta global de desarrollo (`npm i -g firebase-tools`) solo para emuladores y despliegue. No forma parte del bundle de la app.

## Seguimiento de complejidad

| Desviación                       | Por qué                                        | Alternativa descartada                                   |
| -------------------------------- | ---------------------------------------------- | -------------------------------------------------------- |
| Colección `sessionAdmins` aparte | No filtrar correos de coadmins a participantes | Guardar los correos en `sessions` (los vería cualquiera) |
| Colección `sessionCodes`         | Unicidad atómica del código sin backend        | Query + escritura (condición de carrera)                 |
