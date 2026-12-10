import { useState } from 'react'
import GoogleIcon from '@mui/icons-material/Google'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { FirebaseError } from 'firebase/app'
import { Navigate, useSearchParams } from 'react-router'
import { paths, safeRedirect } from '@/app/routes'
import { LoadingState } from '@/components/LoadingState'
import { PageContainer } from '@/components/PageContainer'
import { useMessages } from '@/i18n'
import { useAuth } from './authContext'

export function LoginPage() {
  const messages = useMessages()
  const { user, initializing, signInWithGoogle } = useAuth()
  const [searchParams] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const redirectTo = safeRedirect(searchParams.get('redirect'), paths.adminDashboard())

  if (initializing) return <LoadingState fullPage />
  if (user?.isGoogleUser) return <Navigate to={redirectTo} replace />

  const handleSignIn = async () => {
    setError(null)
    setPending(true)
    try {
      await signInWithGoogle()
    } catch (caught) {
      const closed = caught instanceof FirebaseError && caught.code === 'auth/popup-closed-by-user'
      setError(closed ? messages.auth.popupClosed : messages.auth.signInError)
    } finally {
      setPending(false)
    }
  }

  return (
    <PageContainer>
      <Card sx={{ maxWidth: 440, mx: 'auto', mt: { xs: 2, sm: 8 } }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3} sx={{ alignItems: 'stretch', textAlign: 'center' }}>
            <Typography variant="h5" component="h1">
              {messages.auth.loginTitle}
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>{messages.auth.loginSubtitle}</Typography>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <Button
              variant="contained"
              size="large"
              startIcon={<GoogleIcon />}
              onClick={handleSignIn}
              disabled={pending}
            >
              {messages.auth.signInWithGoogle}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
