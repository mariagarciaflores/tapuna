import { initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'
import { readEnv } from './env'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

let services: FirebaseServices | null = null

/** Singleton perezoso: Firebase se inicializa una sola vez, al primer uso. */
export function getFirebase(): FirebaseServices {
  if (services) return services

  const env = readEnv()
  const app = initializeApp(env.firebase)
  const auth = getAuth(app)
  const db = getFirestore(app)

  if (env.useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }

  services = { app, auth, db }
  return services
}
