/** Rutas de la app en un solo lugar. */
export const ROUTES = {
  home: '/',
  participantSession: '/s/:sessionId',
  adminLogin: '/admin/login',
  adminDashboard: '/admin',
  adminSession: '/admin/sessions/:sessionId',
} as const

export const paths = {
  home: () => ROUTES.home,
  participantSession: (sessionId: string) => `/s/${encodeURIComponent(sessionId)}`,
  adminLogin: (redirectTo?: string) =>
    redirectTo
      ? `${ROUTES.adminLogin}?redirect=${encodeURIComponent(redirectTo)}`
      : ROUTES.adminLogin,
  adminDashboard: () => ROUTES.adminDashboard,
  adminSession: (sessionId: string) => `/admin/sessions/${encodeURIComponent(sessionId)}`,
}

/** URL absoluta para compartir (enlace y QR). */
export function participantUrl(sessionId: string, origin: string = window.location.origin): string {
  return `${origin}${paths.participantSession(sessionId)}`
}

/** Solo permite redirecciones internas (evita open redirects). */
export function safeRedirect(target: string | null, fallback: string): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback
  return target
}
