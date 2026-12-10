import { useState } from 'react'
import LogoutIcon from '@mui/icons-material/Logout'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router'
import { paths } from '@/app/routes'
import { useMessages } from '@/i18n'
import { useAuth } from './authContext'

/** Avatar del admin con opción de cerrar sesión. Oculto para participantes. */
export function UserMenu() {
  const messages = useMessages()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  if (!user?.isGoogleUser) return null

  const handleSignOut = async () => {
    setAnchor(null)
    await signOut()
    navigate(paths.home())
  }

  return (
    <>
      <IconButton
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label={messages.auth.userMenu}
      >
        <Avatar
          src={user.photoURL ?? undefined}
          alt={user.displayName ?? user.email ?? ''}
          sx={{ width: 32, height: 32 }}
          slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
        />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        <Typography variant="body2" sx={{ px: 2, py: 1, color: 'text.secondary' }}>
          {user.email}
        </Typography>
        <Divider />
        <MenuItem onClick={handleSignOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          {messages.auth.signOut}
        </MenuItem>
      </Menu>
    </>
  )
}
