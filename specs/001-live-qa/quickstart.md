# Quickstart: Live Q&A

## Requisitos

- Node.js 22 o superior
- Java 11 o superior (solo para los emuladores de Firebase y `npm run test:rules`)
- Firebase CLI global: `npm i -g firebase-tools` (ver motivo en plan.md)

## 1. Instalar

```bash
npm ci
cp .env.example .env.local
```

## 2. Playground (sin Firebase)

```bash
npm run dev:playground
```

Abre la app con una sesión de ejemplo. El botón **Playground** (abajo a la izquierda) cambia de identidad (admin, coadmin, participantes, sin sesión), lleva a cada pantalla y restablece los datos.

Catálogo de componentes: `npm run storybook` (http://localhost:6006).

## 2a. Desarrollo local con emuladores (sin tocar tu proyecto real)

En `.env.local`:

```
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-tapuna.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-tapuna
VITE_FIREBASE_STORAGE_BUCKET=demo-tapuna.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=0
VITE_FIREBASE_APP_ID=demo
VITE_USE_FIREBASE_EMULATORS=true
```

```bash
npm run dev:emulators   # terminal 1 — Auth :9099, Firestore :8080, UI :4000
npm run dev             # terminal 2 — http://localhost:5173
```

El emulador de Auth muestra una pantalla falsa de Google para iniciar sesión como admin.

## 2b. Usar un proyecto real de Firebase

1. Crea un proyecto en la [consola de Firebase](https://console.firebase.google.com/).
2. **Authentication → Sign-in method**: habilita **Google** y **Anónimo**.
3. **Firestore Database**: créala (modo producción).
4. **Configuración del proyecto → Tus apps → Web**: registra una app y copia la config en `.env.local` (`VITE_USE_FIREBASE_EMULATORS=false`).
5. Despliega reglas e índices:
   ```bash
   firebase login
   firebase use --add          # elige tu proyecto
   firebase deploy --only firestore:rules,firestore:indexes
   ```
6. `npm run dev`

## 3. Validar los escenarios de la spec

| Escenario  | Pasos                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Historia 1 | `/admin` → iniciar sesión con Google → "Nueva sesión" → "Compartir" muestra enlace, código y QR  |
| Historia 2 | Abrir el enlace en una ventana privada → preguntar sin nombre → aparece como "Anónimo"           |
| Historia 3 | En la ventana privada: ⋮ → Editar / Eliminar. En otra ventana privada no aparece ⋮               |
| Historia 4 | Votar desde otra ventana. Activar "Downvotes" en Ajustes y comprobar que aparece 👎              |
| Historia 5 | Activar "Respuestas" → "Responder" en una pregunta publicada                                     |
| Historia 6 | Admin: banear → pestaña "Baneadas" → Restaurar; favoritas; etiquetas; orden por fecha            |
| Historia 7 | Ajustes: cambiar el límite a 20 y comprobar que el participante ya no puede enviar 21 caracteres |
| Historia 8 | Ajustes → Coadmins → agregar un correo → ese usuario ve la sesión en `/admin`                    |

## 4. Calidad

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:rules    # reglas de Firestore contra el emulador
```

## 5. Desplegar en Firebase Hosting (opcional)

```bash
npm run build
firebase deploy --only hosting
```

Recuerda agregar tu dominio en **Authentication → Settings → Authorized domains**.
