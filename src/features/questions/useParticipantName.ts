import { STORAGE_KEYS } from '@/domain/constants'
import { normalizeAuthorName } from '@/domain/validation'
import { useLocalStorageState } from '@/hooks/useLocalStorageState'

/** Nombre opcional del participante, recordado en este navegador. */
export function useParticipantName() {
  const [name, setName] = useLocalStorageState(STORAGE_KEYS.participantName)
  return { name, setName, authorName: normalizeAuthorName(name) }
}
