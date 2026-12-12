import { createContext, useContext, useEffect, useState, useMemo, type ReactNode } from 'react'
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

type Mode = 'light' | 'dark'

const ThemeContext = createContext<{ theme: Mode; toggle: () => void } | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(() => {
    if (typeof window === 'undefined') return 'light'
    const saved = localStorage.getItem('theme') as Mode | null
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    localStorage.setItem('theme', mode)
  }, [mode])

  const muiTheme = useMemo(() =>
    createTheme({
      palette: {
        mode,
        ...(mode === 'light'
          ? {
              primary: { main: '#C8340A' },
              background: { default: '#F4F2ED', paper: '#FFFFFF' },
              text: { primary: '#141210', secondary: '#8A877F' },
              divider: '#E0DDD6',
            }
          : {
              primary: { main: '#F59E0B' },
              background: { default: '#141210', paper: '#1E1C1A' },
              text: { primary: '#F4F2ED', secondary: '#76736E' },
              divider: '#2A2825',
            }),
      },
      typography: {
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        h1: { fontWeight: 900 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 700 },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 700 },
      },
      shape: { borderRadius: 4 },
      components: {
        MuiButton: {
          styleOverrides: {
            root: { textTransform: 'none', fontWeight: 600, borderRadius: 4 },
          },
        },
        MuiAppBar: {
          styleOverrides: {
            root: { boxShadow: 'none' },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: { borderRadius: 8 },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: { backgroundImage: 'none' },
          },
        },
      },
    }),
    [mode]
  )

  return (
    <ThemeContext.Provider value={{ theme: mode, toggle: () => setMode(m => m === 'dark' ? 'light' : 'dark') }}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider')
  return ctx
}
