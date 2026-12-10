import { createTheme, type Theme } from '@mui/material/styles'
import { brand, shape, spacingUnit, surfaces, typography, type ThemeMode } from './tokens'

/** Factory: construye el tema de MUI a partir de los tokens. */
export function createAppTheme(mode: ThemeMode): Theme {
  const surface = surfaces[mode]
  return createTheme({
    palette: {
      mode,
      primary: { main: mode === 'light' ? brand.primary : brand.primaryLight },
      secondary: { main: brand.secondary },
      success: { main: brand.success },
      warning: { main: brand.warning },
      error: { main: brand.error },
      background: { default: surface.background, paper: surface.paper },
      text: { primary: surface.textPrimary, secondary: surface.textSecondary },
      divider: surface.border,
    },
    shape: { borderRadius: shape.borderRadius },
    spacing: spacingUnit,
    typography: {
      fontFamily: typography.fontFamily,
      h1: { fontWeight: typography.headingWeight },
      h2: { fontWeight: typography.headingWeight },
      h3: { fontWeight: typography.headingWeight },
      h4: { fontWeight: typography.headingWeight },
      h5: { fontWeight: typography.headingWeight },
      h6: { fontWeight: typography.headingWeight },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      // `gap` en vez de márgenes: permite `ml: 'auto'` dentro de un Stack con spacing.
      MuiStack: {
        defaultProps: { useFlexGap: true },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          outlined: { borderColor: surface.border },
        },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 500 } },
      },
      MuiTextField: {
        defaultProps: { fullWidth: true },
      },
      MuiDialog: {
        defaultProps: { fullWidth: true, maxWidth: 'sm' },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'inherit' },
        styleOverrides: {
          root: { borderBottom: `1px solid ${surface.border}` },
        },
      },
    },
  })
}
