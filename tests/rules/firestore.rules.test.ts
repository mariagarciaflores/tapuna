/**
 * Tests de firestore.rules contra el emulador.
 * Ejecutar con: npm run test:rules  (requiere Firebase CLI global y Java 11+).
 * Contrato: specs/001-live-qa/contracts/firestore-access.md
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const PROJECT_ID = 'demo-tapuna'
const SESSION_ID = 'session-1'
const CODE = 'ABC234'

const OWNER = { uid: 'owner-uid', email: 'owner@gmail.com' }
const COADMIN = { uid: 'coadmin-uid', email: 'coadmin@gmail.com' }
const STRANGER = { uid: 'stranger-uid', email: 'stranger@gmail.com' }
const ALICE = 'alice-anon'
const BOB = 'bob-anon'

let env: RulesTestEnvironment

const googleDb = (user: { uid: string; email: string }, emailVerified = true): Firestore =>
  env
    .authenticatedContext(user.uid, {
      email: user.email,
      email_verified: emailVerified,
      firebase: { sign_in_provider: 'google.com' },
    })
    .firestore() as unknown as Firestore

const anonDb = (uid: string): Firestore =>
  env
    .authenticatedContext(uid, {
      provider_id: 'anonymous',
      firebase: { sign_in_provider: 'anonymous' },
    })
    .firestore() as unknown as Firestore

const unauthDb = (): Firestore => env.unauthenticatedContext().firestore() as unknown as Firestore

const defaultSettings = {
  moderation: false,
  replies: false,
  characterLimit: 160,
  labels: false,
  downvotes: false,
}

type Settings = typeof defaultSettings

function questionData(authorId: string, overrides: Record<string, unknown> = {}) {
  return {
    text: '¿Qué es un signal?',
    authorId,
    authorName: null,
    status: 'approved',
    isFavorite: false,
    labelIds: [],
    upvoterIds: [],
    downvoterIds: [],
    isEdited: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  }
}

/** Siembra una sesión completa saltándose las reglas. */
async function seed(settings: Partial<Settings> = {}) {
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore
    await setDoc(doc(db, 'sessions', SESSION_ID), {
      title: 'Angular Meetup',
      description: '',
      code: CODE,
      ownerId: OWNER.uid,
      settings: { ...defaultSettings, ...settings },
      createdAt: Timestamp.now(),
    })
    await setDoc(doc(db, 'sessionAdmins', SESSION_ID), {
      ownerId: OWNER.uid,
      ownerEmail: OWNER.email,
      adminEmails: [OWNER.email, COADMIN.email],
    })
    await setDoc(doc(db, 'sessionCodes', CODE), { sessionId: SESSION_ID })
    const now = Timestamp.now()
    const base = { ...questionData(ALICE), createdAt: now, updatedAt: now }
    await setDoc(doc(db, 'sessions', SESSION_ID, 'questions', 'q-approved'), base)
    await setDoc(doc(db, 'sessions', SESSION_ID, 'questions', 'q-pending'), {
      ...base,
      status: 'pending',
    })
    await setDoc(doc(db, 'sessions', SESSION_ID, 'questions', 'q-banned'), {
      ...base,
      status: 'banned',
    })
  })
}

const questionRef = (db: Firestore, id: string) => doc(db, 'sessions', SESSION_ID, 'questions', id)
const questionsCol = (db: Firestore) => collection(db, 'sessions', SESSION_ID, 'questions')

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8') },
  })
})

afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
})

// ---------------------------------------------------------------------------
describe('sessions (FR-001, FR-003, FR-010, FR-011, FR-014)', () => {
  function createSessionBatch(
    db: Firestore,
    ownerUid: string,
    ownerEmail: string,
    sessionId = 'new-session',
    code = 'XYZ789',
  ) {
    const batch = writeBatch(db)
    batch.set(doc(db, 'sessions', sessionId), {
      title: 'Nueva',
      description: '',
      code,
      ownerId: ownerUid,
      settings: defaultSettings,
      createdAt: serverTimestamp(),
    })
    batch.set(doc(db, 'sessionAdmins', sessionId), {
      ownerId: ownerUid,
      ownerEmail,
      adminEmails: [ownerEmail],
    })
    batch.set(doc(db, 'sessionCodes', code), { sessionId })
    return batch.commit()
  }

  it('un usuario de Google crea una sesión', async () => {
    await assertSucceeds(createSessionBatch(googleDb(STRANGER), STRANGER.uid, STRANGER.email))
  })

  it('un anónimo no puede crear sesiones', async () => {
    await assertFails(createSessionBatch(anonDb(ALICE), ALICE, 'alice@gmail.com'))
  })

  it('un usuario de Google sin correo verificado no puede crear sesiones', async () => {
    await assertFails(createSessionBatch(googleDb(STRANGER, false), STRANGER.uid, STRANGER.email))
  })

  it('no se puede reutilizar un código existente', async () => {
    await seed()
    await assertFails(
      createSessionBatch(googleDb(STRANGER), STRANGER.uid, STRANGER.email, 'other', CODE),
    )
  })

  it('no se puede crear una sesión a nombre de otro', async () => {
    await assertFails(createSessionBatch(googleDb(STRANGER), OWNER.uid, OWNER.email))
  })

  it('un participante lee la sesión; sin auth no', async () => {
    await seed()
    await assertSucceeds(getDoc(doc(anonDb(ALICE), 'sessions', SESSION_ID)))
    await assertFails(getDoc(doc(unauthDb(), 'sessions', SESSION_ID)))
  })

  it('un coadmin edita los ajustes', async () => {
    await seed()
    await assertSucceeds(
      updateDoc(doc(googleDb(COADMIN), 'sessions', SESSION_ID), {
        settings: { ...defaultSettings, moderation: true, characterLimit: 500 },
      }),
    )
  })

  it('un participante o un extraño no editan los ajustes', async () => {
    await seed()
    const changes = { settings: { ...defaultSettings, moderation: true } }
    await assertFails(updateDoc(doc(anonDb(ALICE), 'sessions', SESSION_ID), changes))
    await assertFails(updateDoc(doc(googleDb(STRANGER), 'sessions', SESSION_ID), changes))
  })

  it('rechaza un límite de caracteres fuera de rango', async () => {
    await seed()
    const db = googleDb(OWNER)
    await assertFails(
      updateDoc(doc(db, 'sessions', SESSION_ID), {
        settings: { ...defaultSettings, characterLimit: 5000 },
      }),
    )
    await assertFails(
      updateDoc(doc(db, 'sessions', SESSION_ID), {
        settings: { ...defaultSettings, characterLimit: 10 },
      }),
    )
  })

  it('el código y el dueño son inmutables', async () => {
    await seed()
    const db = googleDb(OWNER)
    await assertFails(updateDoc(doc(db, 'sessions', SESSION_ID), { code: 'ZZZ999' }))
    await assertFails(updateDoc(doc(db, 'sessions', SESSION_ID), { ownerId: STRANGER.uid }))
  })
})

// ---------------------------------------------------------------------------
describe('sessionCodes (FR-011, FR-012)', () => {
  it('un participante resuelve un código', async () => {
    await seed()
    await assertSucceeds(getDoc(doc(anonDb(ALICE), 'sessionCodes', CODE)))
  })

  it('nadie puede listar códigos', async () => {
    await seed()
    await assertFails(getDocs(collection(anonDb(ALICE), 'sessionCodes')))
    await assertFails(getDocs(collection(googleDb(OWNER), 'sessionCodes')))
  })
})

// ---------------------------------------------------------------------------
describe('sessionAdmins (FR-013, FR-015)', () => {
  const adminsRef = (db: Firestore) => doc(db, 'sessionAdmins', SESSION_ID)

  it('el dueño agrega un coadmin', async () => {
    await seed()
    await assertSucceeds(
      updateDoc(adminsRef(googleDb(OWNER)), { adminEmails: arrayUnion('new@gmail.com') }),
    )
  })

  it('un coadmin no gestiona coadmins', async () => {
    await seed()
    await assertFails(
      updateDoc(adminsRef(googleDb(COADMIN)), { adminEmails: arrayUnion('new@gmail.com') }),
    )
  })

  it('el dueño no puede quitarse a sí mismo', async () => {
    await seed()
    await assertFails(updateDoc(adminsRef(googleDb(OWNER)), { adminEmails: [COADMIN.email] }))
  })

  it('los participantes no ven los correos de los admins', async () => {
    await seed()
    await assertFails(getDoc(adminsRef(anonDb(ALICE))))
    await assertFails(getDoc(adminsRef(googleDb(STRANGER))))
  })

  it('un admin lista sus sesiones con array-contains', async () => {
    await seed()
    const db = googleDb(COADMIN)
    await assertSucceeds(
      getDocs(
        query(
          collection(db, 'sessionAdmins'),
          where('adminEmails', 'array-contains', COADMIN.email),
        ),
      ),
    )
  })
})

// ---------------------------------------------------------------------------
describe('questions: crear y leer (FR-020 – FR-024)', () => {
  it('un participante publica una pregunta', async () => {
    await seed()
    await assertSucceeds(addDoc(questionsCol(anonDb(BOB)), questionData(BOB)))
  })

  it('no puede publicar a nombre de otro', async () => {
    await seed()
    await assertFails(addDoc(questionsCol(anonDb(BOB)), questionData(ALICE)))
  })

  it('respeta el límite de caracteres', async () => {
    await seed({ characterLimit: 20 })
    await assertFails(
      addDoc(questionsCol(anonDb(BOB)), questionData(BOB, { text: 'x'.repeat(21) })),
    )
    await assertSucceeds(
      addDoc(questionsCol(anonDb(BOB)), questionData(BOB, { text: 'x'.repeat(20) })),
    )
  })

  it('no acepta texto vacío', async () => {
    await seed()
    await assertFails(addDoc(questionsCol(anonDb(BOB)), questionData(BOB, { text: '   ' })))
  })

  it('con moderación la pregunta debe nacer en revisión', async () => {
    await seed({ moderation: true })
    await assertFails(addDoc(questionsCol(anonDb(BOB)), questionData(BOB)))
    await assertSucceeds(
      addDoc(questionsCol(anonDb(BOB)), questionData(BOB, { status: 'pending' })),
    )
  })

  it('no puede autoasignarse votos, favorita ni etiquetas', async () => {
    await seed()
    const db = anonDb(BOB)
    await assertFails(addDoc(questionsCol(db), questionData(BOB, { upvoterIds: ['x', 'y'] })))
    await assertFails(addDoc(questionsCol(db), questionData(BOB, { isFavorite: true })))
    await assertFails(addDoc(questionsCol(db), questionData(BOB, { labelIds: ['l1'] })))
  })

  it('no puede inventar la fecha', async () => {
    await seed()
    await assertFails(
      addDoc(questionsCol(anonDb(BOB)), questionData(BOB, { createdAt: Timestamp.fromMillis(0) })),
    )
  })

  it('un participante ve las publicadas y no las ajenas en revisión o baneadas', async () => {
    await seed()
    const db = anonDb(BOB)
    await assertSucceeds(getDocs(query(questionsCol(db), where('status', '==', 'approved'))))
    await assertFails(getDoc(questionRef(db, 'q-pending')))
    await assertFails(getDoc(questionRef(db, 'q-banned')))
    await assertFails(getDocs(questionsCol(db)))
  })

  it('el autor ve sus preguntas en revisión', async () => {
    await seed()
    const db = anonDb(ALICE)
    await assertSucceeds(getDoc(questionRef(db, 'q-pending')))
    await assertSucceeds(getDocs(query(questionsCol(db), where('authorId', '==', ALICE))))
  })

  it('un admin ve todas', async () => {
    await seed()
    await assertSucceeds(getDocs(questionsCol(googleDb(COADMIN))))
  })
})

// ---------------------------------------------------------------------------
describe('questions: editar y eliminar (FR-022, FR-023)', () => {
  const edit = (overrides: Record<string, unknown> = {}) => ({
    text: 'Editada',
    authorName: 'Alice',
    isEdited: true,
    updatedAt: serverTimestamp(),
    ...overrides,
  })

  it('el autor edita su pregunta', async () => {
    await seed()
    await assertSucceeds(updateDoc(questionRef(anonDb(ALICE), 'q-approved'), edit()))
  })

  it('otro participante no puede editarla', async () => {
    await seed()
    await assertFails(updateDoc(questionRef(anonDb(BOB), 'q-approved'), edit()))
  })

  it('con moderación, editar vuelve a revisión', async () => {
    await seed({ moderation: true })
    const db = anonDb(ALICE)
    await assertFails(updateDoc(questionRef(db, 'q-approved'), edit()))
    await assertSucceeds(updateDoc(questionRef(db, 'q-approved'), edit({ status: 'pending' })))
  })

  it('el autor no puede autoaprobarse ni editar una baneada', async () => {
    await seed()
    const db = anonDb(ALICE)
    await assertFails(updateDoc(questionRef(db, 'q-pending'), edit({ status: 'approved' })))
    await assertFails(updateDoc(questionRef(db, 'q-banned'), edit()))
  })

  it('el autor elimina su pregunta; otros no', async () => {
    await seed()
    await assertFails(deleteDoc(questionRef(anonDb(BOB), 'q-approved')))
    await assertSucceeds(deleteDoc(questionRef(anonDb(ALICE), 'q-approved')))
  })
})

// ---------------------------------------------------------------------------
describe('questions: votos (FR-030, FR-031)', () => {
  it('un participante da y quita su upvote', async () => {
    await seed()
    const ref = questionRef(anonDb(BOB), 'q-approved')
    await assertSucceeds(updateDoc(ref, { upvoterIds: arrayUnion(BOB) }))
    await assertSucceeds(updateDoc(ref, { upvoterIds: arrayRemove(BOB) }))
  })

  it('no puede votar por otro', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(anonDb(BOB), 'q-approved'), { upvoterIds: arrayUnion('someone-else') }),
    )
  })

  it('no puede duplicar su voto', async () => {
    await seed()
    await assertFails(updateDoc(questionRef(anonDb(BOB), 'q-approved'), { upvoterIds: [BOB, BOB] }))
  })

  it('downvote solo si está activo', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(anonDb(BOB), 'q-approved'), { downvoterIds: arrayUnion(BOB) }),
    )
  })

  it('con downvotes activos puede votar en contra, pero no ambos a la vez', async () => {
    await seed({ downvotes: true })
    const ref = questionRef(anonDb(BOB), 'q-approved')
    await assertSucceeds(updateDoc(ref, { downvoterIds: arrayUnion(BOB) }))
    await assertFails(updateDoc(ref, { upvoterIds: arrayUnion(BOB) }))
    await assertSucceeds(
      updateDoc(ref, { upvoterIds: arrayUnion(BOB), downvoterIds: arrayRemove(BOB) }),
    )
  })

  it('no se vota una pregunta en revisión', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(anonDb(ALICE), 'q-pending'), { upvoterIds: arrayUnion(ALICE) }),
    )
  })

  it('votar no permite cambiar otros campos', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(anonDb(BOB), 'q-approved'), {
        upvoterIds: arrayUnion(BOB),
        isFavorite: true,
      }),
    )
  })
})

// ---------------------------------------------------------------------------
describe('questions: moderación del admin (FR-050 – FR-054)', () => {
  const adminChange = (changes: Record<string, unknown>) => ({
    ...changes,
    updatedAt: serverTimestamp(),
  })

  it('un admin banea, restaura, marca favorita y etiqueta', async () => {
    await seed()
    const ref = questionRef(googleDb(COADMIN), 'q-approved')
    await assertSucceeds(updateDoc(ref, adminChange({ status: 'banned' })))
    await assertSucceeds(updateDoc(ref, adminChange({ status: 'approved' })))
    await assertSucceeds(updateDoc(ref, adminChange({ isFavorite: true })))
    await assertSucceeds(updateDoc(ref, adminChange({ labelIds: ['l1', 'l2'] })))
  })

  it('un admin no puede editar el texto ajeno', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(googleDb(OWNER), 'q-approved'), adminChange({ text: 'censurado' })),
    )
  })

  it('máximo 10 etiquetas por pregunta', async () => {
    await seed()
    const labelIds = Array.from({ length: 11 }, (_, index) => `l${index}`)
    await assertFails(
      updateDoc(questionRef(googleDb(OWNER), 'q-approved'), adminChange({ labelIds })),
    )
  })

  it('participantes y extraños no moderan', async () => {
    await seed()
    await assertFails(
      updateDoc(questionRef(anonDb(ALICE), 'q-approved'), adminChange({ status: 'banned' })),
    )
    await assertFails(
      updateDoc(questionRef(googleDb(STRANGER), 'q-approved'), adminChange({ isFavorite: true })),
    )
  })
})

// ---------------------------------------------------------------------------
describe('labels (FR-053)', () => {
  const labelsCol = (db: Firestore) => collection(db, 'sessions', SESSION_ID, 'labels')
  const label = (overrides: Record<string, unknown> = {}) => ({
    name: 'Frontend',
    color: '#4F46E5',
    createdAt: serverTimestamp(),
    ...overrides,
  })

  it('un admin crea etiquetas válidas', async () => {
    await seed()
    await assertSucceeds(addDoc(labelsCol(googleDb(COADMIN)), label()))
  })

  it('rechaza colores o nombres inválidos', async () => {
    await seed()
    const db = googleDb(OWNER)
    await assertFails(addDoc(labelsCol(db), label({ color: 'red' })))
    await assertFails(addDoc(labelsCol(db), label({ name: '' })))
    await assertFails(addDoc(labelsCol(db), label({ name: 'x'.repeat(31) })))
  })

  it('un participante no crea etiquetas pero sí las lee', async () => {
    await seed()
    await assertFails(addDoc(labelsCol(anonDb(ALICE)), label()))
    await assertSucceeds(getDocs(labelsCol(anonDb(ALICE))))
  })
})

// ---------------------------------------------------------------------------
describe('replies (FR-040 – FR-042)', () => {
  const repliesCol = (db: Firestore) => collection(db, 'sessions', SESSION_ID, 'replies')
  const reply = (authorId: string, overrides: Record<string, unknown> = {}) => ({
    questionId: 'q-approved',
    text: '¡Buena pregunta!',
    authorId,
    authorName: null,
    isAdmin: false,
    createdAt: serverTimestamp(),
    ...overrides,
  })

  it('con respuestas desactivadas no se puede responder', async () => {
    await seed()
    await assertFails(addDoc(repliesCol(anonDb(BOB)), reply(BOB)))
  })

  it('con respuestas activas un participante responde', async () => {
    await seed({ replies: true })
    await assertSucceeds(addDoc(repliesCol(anonDb(BOB)), reply(BOB)))
  })

  it('un participante no puede hacerse pasar por admin', async () => {
    await seed({ replies: true })
    await assertFails(addDoc(repliesCol(anonDb(BOB)), reply(BOB, { isAdmin: true })))
  })

  it('un admin responde con la insignia de admin', async () => {
    await seed({ replies: true })
    await assertSucceeds(
      addDoc(repliesCol(googleDb(COADMIN)), reply(COADMIN.uid, { isAdmin: true })),
    )
    await assertFails(addDoc(repliesCol(googleDb(COADMIN)), reply(COADMIN.uid, { isAdmin: false })))
  })

  it('no se responde a preguntas en revisión', async () => {
    await seed({ replies: true })
    await assertFails(addDoc(repliesCol(anonDb(BOB)), reply(BOB, { questionId: 'q-pending' })))
  })

  it('autor y admin eliminan respuestas; otros no', async () => {
    await seed({ replies: true })
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore() as unknown as Firestore
      await setDoc(doc(db, 'sessions', SESSION_ID, 'replies', 'r1'), {
        ...reply(BOB),
        createdAt: Timestamp.now(),
      })
      await setDoc(doc(db, 'sessions', SESSION_ID, 'replies', 'r2'), {
        ...reply(BOB),
        createdAt: Timestamp.now(),
      })
    })
    await assertFails(deleteDoc(doc(anonDb(ALICE), 'sessions', SESSION_ID, 'replies', 'r1')))
    await assertSucceeds(deleteDoc(doc(anonDb(BOB), 'sessions', SESSION_ID, 'replies', 'r1')))
    await assertSucceeds(deleteDoc(doc(googleDb(OWNER), 'sessions', SESSION_ID, 'replies', 'r2')))
  })
})
