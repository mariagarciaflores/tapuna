import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import { useLocale, useMessages } from './i18nContext'

/** Selector de idioma. No se muestra mientras haya un solo idioma registrado (FR-104). */
export function LanguageSelector() {
  const messages = useMessages()
  const { locale, availableLocales, setLocale } = useLocale()
  if (availableLocales.length < 2) return null

  return (
    <Select
      size="small"
      variant="standard"
      disableUnderline
      value={locale}
      onChange={(event) => setLocale(event.target.value)}
      inputProps={{ 'aria-label': messages.language.label }}
    >
      {availableLocales.map((item) => (
        <MenuItem key={item.code} value={item.code}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  )
}
