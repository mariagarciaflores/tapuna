import ForumIcon from '@mui/icons-material/Forum'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import { Link as RouterLink, Outlet } from 'react-router'
import { ThemeToggleButton } from '@/components/ThemeToggleButton'
import { useAuth } from '@/features/auth/authContext'
import { UserMenu } from '@/features/auth/UserMenu'
import { LanguageSelector, useMessages } from '@/i18n'
import { layout } from '@/theme/tokens'
import { paths } from './routes'

export function AppLayout() {
  const messages = useMessages()
  const { user } = useAuth()
  const homePath = user?.isGoogleUser ? paths.adminDashboard() : paths.home()

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky">
        <Toolbar sx={{ minHeight: layout.headerHeight, gap: 1 }}>
          <Link
            component={RouterLink}
            to={homePath}
            underline="none"
            color="inherit"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontWeight: 700,
              fontSize: '1.125rem',
            }}
          >
            <ForumIcon color="primary" />
            {messages.app.name}
          </Link>
          <Stack direction="row" spacing={0.5} sx={{ ml: 'auto', alignItems: 'center' }}>
            <LanguageSelector />
            <ThemeToggleButton />
            <UserMenu />
          </Stack>
        </Toolbar>
      </AppBar>
      <Outlet />
    </Box>
  )
}
