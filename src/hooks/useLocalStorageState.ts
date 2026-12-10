import { useCallback, useState } from 'react'
import { readStorage, writeStorage } from './storage'

/** Estado de texto persistido en localStorage. */
export function useLocalStorageState(
  key: string,
  initialValue = '',
): [string, (value: string) => void] {
  const [value, setValue] = useState<string>(() => readStorage(key) ?? initialValue)

  const update = useCallback(
    (next: string) => {
      setValue(next)
      writeStorage(key, next)
    },
    [key],
  )

  return [value, update]
}
