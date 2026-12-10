# Plan de implementación: Tapuna, i18n extensible, playground y Storybook

**Rama:** `002-dx-playground-i18n` · **Fecha:** 2026-12-10 · **Spec:** [spec.md](./spec.md)

## Resumen

- **i18n:** registro tipado de idiomas + `I18nProvider` (contexto) que expone los textos, el locale de `Intl` y `setLocale`. Sin librería externa: el tipo `Messages` obliga a que cada idioma esté completo.
- **Playground:** el backend en memoria que ya usaban los tests pasa a `src/services/fake/` y se reutiliza en una app de demo que se carga solo con `vite --mode playground`. La importación dinámica queda detrás de `import.meta.env.MODE`, así que el build de producción la elimina.
- **Storybook 11** (`@storybook/react-vite`) reutilizando la configuración de Vite y los mismos providers (`AppProviders`) con el backend falso.
- **DRY:** un único `AppProviders` compone los providers para la app real, el playground, los tests y Storybook.

## Chequeo de constitución

| Principio                | ¿Cumple? | Notas                                                                                    |
| ------------------------ | -------- | ---------------------------------------------------------------------------------------- |
| I. La spec manda         | ✅       | FR-101 – FR-108 trazados en tasks.md                                                     |
| II. Seguridad primero    | ✅       | Storybook aprobado explícitamente; `npm audit` en 0; el playground no llega a producción |
| III. Tipado estricto     | ✅       | `Messages` como contrato de cada idioma                                                  |
| IV. Componentes y DRY    | ✅       | `AppProviders` compartido; fakes reutilizados por tests, playground y Storybook          |
| V. Tema centralizado     | ✅       | Storybook alterna el tema con el mismo `ThemeModeProvider`                               |
| VI. Textos centralizados | ✅       | Los textos del playground también van en el archivo de idioma                            |
| VII. Calidad verificable | ✅       | Las stories se renderizan en Vitest; el CI compila Storybook                             |

## Estructura

```
src/i18n/
  locales/es.ts          # textos en español + tipo Messages
  locales/index.ts       # registro: { es: { label, intlLocale, messages } }
  I18nProvider.tsx       # estado, persistencia, detección, <html lang>
  i18nContext.ts         # useMessages(), useLocale()
  LanguageSelector.tsx   # se oculta si hay un solo idioma
src/app/AppProviders.tsx # composición única de providers (inyectables)
src/services/fake/       # backend y auth en memoria (antes en src/test/fakes.ts)
src/playground/          # seed, PlaygroundApp, PlaygroundPanel
.storybook/              # main.ts, preview.tsx
src/**/*.stories.tsx     # stories junto a cada componente
src/stories.test.tsx     # renderiza todas las stories en Vitest
```

## Dependencias nuevas (aprobadas por el usuario)

| Paquete               | Tipo | Motivo                                                                              |
| --------------------- | ---- | ----------------------------------------------------------------------------------- |
| storybook             | dev  | Núcleo de Storybook (herramienta estándar de la industria, mantenida por Chromatic) |
| @storybook/react-vite | dev  | Integración oficial con React + Vite                                                |
| @storybook/addon-a11y | dev  | Revisión de accesibilidad (axe-core) por story                                      |

`npm audit` tras instalarlas: 0 vulnerabilidades.

## Limitación conocida

Storybook 11 genera la tabla de props (Controls automáticos y Docs) con la API de TypeScript 6, y el proyecto usa TypeScript 7 (plantilla oficial de Vite). Las stories y sus controles basados en `args` funcionan; lo único que falta es la tabla de props inferida. Para activarla, Storybook recomienda instalar TS 6 junto a TS 7 (`"typescript": "npm:@typescript/typescript6@^6.0.2"` + `"@typescript/native": "npm:typescript@^7.0.2"`). No se hizo porque cambia la cadena de herramientas y requiere aprobación.
