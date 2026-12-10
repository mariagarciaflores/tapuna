import { participantUrl, paths, safeRedirect } from './routes'

describe('routes', () => {
  it('construye la URL pública de la sesión (FR-012)', () => {
    expect(participantUrl('abc', 'https://tapuna.app')).toBe('https://tapuna.app/s/abc')
  })

  it('codifica ids en las rutas', () => {
    expect(paths.adminSession('a/b')).toBe('/admin/sessions/a%2Fb')
  })

  it('safeRedirect evita redirecciones externas', () => {
    expect(safeRedirect('/admin/sessions/1', '/admin')).toBe('/admin/sessions/1')
    expect(safeRedirect('https://evil.com', '/admin')).toBe('/admin')
    expect(safeRedirect('//evil.com', '/admin')).toBe('/admin')
    expect(safeRedirect(null, '/admin')).toBe('/admin')
  })
})
