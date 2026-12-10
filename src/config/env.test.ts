import { readEnv } from './env'

const complete = {
  VITE_FIREBASE_API_KEY: 'key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo',
  VITE_FIREBASE_STORAGE_BUCKET: 'demo.appspot.com',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '123',
  VITE_FIREBASE_APP_ID: 'app',
}

describe('readEnv', () => {
  it('lee la configuración completa', () => {
    const env = readEnv({ ...complete, VITE_USE_FIREBASE_EMULATORS: 'true' })
    expect(env.firebase.projectId).toBe('demo')
    expect(env.useEmulators).toBe(true)
  })

  it('emuladores desactivados por defecto', () => {
    expect(readEnv(complete).useEmulators).toBe(false)
  })

  it('lista las variables que faltan', () => {
    const { VITE_FIREBASE_APP_ID: _omit, ...partial } = complete
    expect(() => readEnv(partial)).toThrow(/VITE_FIREBASE_APP_ID/)
  })
})
