import DarkModeIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeIcon from '@mui/icons-material/LightModeOutlined'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useMessages } from '@/i18n'
import { useThemeMode } from '@/theme/themeModeContext'

export function ThemeToggleButton() {
  const { mode, toggleMode } = useThemeMode()
  const messages = useMessages()
  const label = mode === 'light' ? messages.theme.toggleToDark : messages.theme.toggleToLight

  return (
    <Tooltip title={label}>
      <IconButton onClick={toggleMode} aria-label={label}>
        {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
      </IconButton>
    </Tooltip>
  )
}
