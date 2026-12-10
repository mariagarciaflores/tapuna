import { useCallback, useMemo } from 'react'
import type { Label } from '@/domain/models'

/** Resuelve ids de etiqueta → etiquetas (ignora ids de etiquetas eliminadas). */
export function useLabelLookup(labels: readonly Label[], enabled: boolean) {
  const byId = useMemo(() => new Map(labels.map((label) => [label.id, label])), [labels])
  return useCallback(
    (labelIds: readonly string[]): Label[] =>
      enabled ? labelIds.flatMap((id) => byId.get(id) ?? []) : [],
    [byId, enabled],
  )
}
