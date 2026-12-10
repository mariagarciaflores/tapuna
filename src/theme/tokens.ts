/**
 * Design tokens: ÚNICO lugar donde se definen colores, tipografía, radios y espacios.
 * Para cambiar el look & feel de toda la app, edita este archivo.
 */
export type ThemeMode = 'light' | 'dark'

export const brand = {
  primary: '#4F46E5',
  primaryLight: '#818CF8',
  secondary: '#0EA5E9',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
} as const

export const surfaces: Record<
  ThemeMode,
  { background: string; paper: string; border: string; textPrimary: string; textSecondary: string }
> = {
  light: {
    background: '#F7F7FB',
    paper: '#FFFFFF',
    border: '#E5E7EB',
    textPrimary: '#111827',
    textSecondary: '#4B5563',
  },
  dark: {
    background: '#0B0D17',
    paper: '#151827',
    border: '#272B3F',
    textPrimary: '#F3F4F6',
    textSecondary: '#A1A6B8',
  },
}

export const typography = {
  fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  headingWeight: 700,
} as const

export const shape = {
  borderRadius: 12,
  pillRadius: 999,
} as const

/** Unidad base de espaciado de MUI (theme.spacing(1) = 8px). */
export const spacingUnit = 8

export const layout = {
  contentMaxWidth: 880,
  headerHeight: 64,
} as const

/** Paleta para etiquetas (accesible sobre fondo claro y oscuro). */
export const labelColors = [
  '#4F46E5',
  '#0EA5E9',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#DB2777',
  '#7C3AED',
  '#0D9488',
] as const

export const defaultLabelColor = labelColors[0]
