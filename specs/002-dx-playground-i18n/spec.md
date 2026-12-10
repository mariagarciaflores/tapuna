# Especificación de feature: Identidad Tapuna, idiomas extensibles, playground y Storybook

**Rama:** `002-dx-playground-i18n` · **Creada:** 2026-12-10 · **Estado:** Aprobada para implementación
**Entrada:** "La app se llamará Tapuna. Interfaz por ahora en español, pero la arquitectura debe permitir agregar otros idiomas. Incluir tests y, si es posible, un playground, además del CI." Sobre el playground, el usuario aclaró: "Ambos" (modo demo y catálogo de componentes).

## Escenarios de usuario y pruebas

### Historia 1 — La app se llama Tapuna (P1)

**Escenarios de aceptación:**

1. **Dado** cualquier pantalla, **entonces** el nombre visible de la app es "Tapuna" (header, portada, pestaña del navegador).

### Historia 2 — Agregar un idioma sin tocar componentes (P1)

Quien mantiene el proyecto puede agregar un idioma creando un archivo de textos y registrándolo, sin modificar componentes.

**Escenarios de aceptación:**

1. **Dado** un solo idioma registrado (español), **entonces** no se muestra el selector de idioma.
2. **Dado** dos o más idiomas registrados, **entonces** aparece un selector en el header y el cambio se aplica al instante en toda la interfaz.
3. **Dado** un idioma elegido, **cuando** el usuario recarga, **entonces** se mantiene su elección.
4. **Dado** que el navegador prefiere un idioma registrado y el usuario nunca eligió uno, **entonces** se usa ese idioma; si no hay ninguno registrado, se usa español.
5. Las fechas relativas ("hace 5 minutos") usan el idioma activo.
6. El atributo `lang` del documento refleja el idioma activo (accesibilidad).
7. Un idioma nuevo que no traduce todos los textos **no compila** (el tipo obliga a completarlo).

### Historia 3 — Playground: probar la app completa sin Firebase (P1)

**Escenarios de aceptación:**

1. **Dado** el proyecto recién clonado y sin `.env.local`, **cuando** se ejecuta `npm run dev:playground`, **entonces** la app abre con una sesión de ejemplo con preguntas, etiquetas y respuestas.
2. Un panel flotante permite cambiar de identidad: **Admin (dueño)**, **Coadmin**, **Participante A**, **Participante B** y **Sin sesión**.
3. Un banner deja claro que los datos son de ejemplo y viven en memoria.
4. Un botón "Restablecer datos" vuelve al estado inicial.
5. El build de producción **no incluye** el código del playground.

### Historia 4 — Storybook: catálogo de componentes (P2)

**Escenarios de aceptación:**

1. `npm run storybook` muestra los componentes reutilizables con sus variantes.
2. Una barra de herramientas permite alternar tema claro/oscuro.
3. Se incluyen controles de accesibilidad (addon a11y).
4. Todas las stories se renderizan en los tests (`npm test`), así una story rota rompe el CI.
5. El CI compila Storybook.

## Requisitos funcionales

- **FR-101**: El nombre de la app DEBE ser "Tapuna" y definirse en un único lugar.
- **FR-102**: Los textos DEBEN organizarse por idioma en un registro tipado. Agregar un idioma = un archivo + una línea en el registro.
- **FR-103**: El idioma activo DEBE persistirse por navegador y detectarse del navegador la primera vez.
- **FR-104**: El selector de idioma DEBE ocultarse si hay un solo idioma registrado.
- **FR-105**: Formatos dependientes del idioma (fechas relativas) DEBEN usar el idioma activo.
- **FR-106**: DEBE existir un modo playground con datos en memoria, cambio de identidad y reinicio, excluido del build de producción.
- **FR-107**: DEBE existir Storybook con stories de los componentes reutilizables, tema conmutable y addon de accesibilidad.
- **FR-108**: El CI DEBE ejecutar también el build de Storybook y el render de todas las stories.

## Criterios de éxito

- **SC-101**: Agregar un idioma de prueba en un test no requiere tocar ningún componente.
- **SC-102**: `npm run dev:playground` funciona sin ninguna variable de entorno.
- **SC-103**: El bundle de producción no contiene el código ni los datos del playground (solo sus textos, que viven en el archivo de idioma).

## Aclaraciones

### Sesión 2026-12-10

- P: ¿Nombre de la app? → R: Tapuna.
- P: ¿Nombre del participante? → R: Opcional, no obligatorio (confirma la suposición de la spec 001).
- P: ¿Idioma? → R: Español por ahora, con arquitectura lista para más idiomas.
- P: ¿Extras? → R: Tests, playground y CI.
- P: ¿Qué es "playground"? → R: Ambos: modo demo sin Firebase **y** Storybook. Storybook es un paquete nuevo, aprobado al elegir esta opción.
