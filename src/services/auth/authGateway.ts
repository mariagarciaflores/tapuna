import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth'

/** Usuario de la app, independiente de Firebase. */
export interface AppUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  /** Cuenta de Google con correo verificado: puede actuar como admin. */
  isGoogleUser: boolean
}

/** Puerto de autenticación (inyectable en tests). */
export interface AuthGateway {
  observe(callback: (user: AppUser | null) => void): () => void
  signInWithGoogle(): Promise<void>
  signInAnonymously(): Promise<AppUser>
  signOut(): Promise<void>
}

export function toAppUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    isGoogleUser:
      !user.isAnonymous &&
      user.emailVerified &&
      user.providerData.some((provider) => provider.providerId === GoogleAuthProvider.PROVIDER_ID),
  }
}

export function createFirebaseAuthGateway(auth: Auth): AuthGateway {
  return {
    observe: (callback) =>
      onAuthStateChanged(auth, (user) => callback(user ? toAppUser(user) : null)),
    async signInWithGoogle() {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      await signInWithPopup(auth, provider)
    },
    async signInAnonymously() {
      const credential = await signInAnonymously(auth)
      return toAppUser(credential.user)
    },
    signOut: () => signOut(auth),
  }
}
