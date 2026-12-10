/** Variables de entorno tipadas y validadas al arrancar. */
export interface FirebaseEnv {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

export interface AppEnv {
  firebase: FirebaseEnv
  useEmulators: boolean
}

const REQUIRED = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
} as const satisfies Record<keyof FirebaseEnv, string>

export function readEnv(
  source: Record<string, string | boolean | undefined> = import.meta.env,
): AppEnv {
  const missing: string[] = []
  const read = (name: string): string => {
    const value = source[name]
    if (typeof value !== 'string' || value.trim() === '') {
      missing.push(name)
      return ''
    }
    return value
  }

  const firebase = Object.fromEntries(
    Object.entries(REQUIRED).map(([key, name]) => [key, read(name)]),
  ) as unknown as FirebaseEnv

  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno: ${missing.join(', ')}. Copia .env.example a .env.local y complétalo.`,
    )
  }

  return { firebase, useEmulators: source.VITE_USE_FIREBASE_EMULATORS === 'true' }
}
