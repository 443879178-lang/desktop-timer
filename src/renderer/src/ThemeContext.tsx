// Requirements: 4.3, 4.5
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

type ThemeMode = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

interface ThemeContextValue {
    theme: ThemeMode
    resolved: ResolvedTheme
    setTheme: (t: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: 'system',
    resolved: 'light',
    setTheme: () => { }
})

function resolveTheme(mode: ThemeMode): ResolvedTheme {
    if (mode === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return mode
}

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
    const [theme, setThemeState] = useState<ThemeMode>('system')
    const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveTheme('system'))

    // Load persisted theme on mount (Requirements: 4.5)
    useEffect(() => {
        const load = async (): Promise<void> => {
            try {
                const saved = await window.api.store.get('theme') as ThemeMode | undefined
                if (saved && ['light', 'dark', 'system'].includes(saved)) {
                    setThemeState(saved)
                    setResolved(resolveTheme(saved))
                }
            } catch {
                // use default
            }
        }
        load()
    }, [])

    // Apply theme to DOM
    useEffect(() => {
        const r = resolveTheme(theme)
        setResolved(r)
        document.documentElement.setAttribute('data-theme', r)
    }, [theme])

    // Listen for system theme changes when mode is 'system'
    useEffect(() => {
        if (theme !== 'system') return
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        const handler = (): void => {
            const r = resolveTheme('system')
            setResolved(r)
            document.documentElement.setAttribute('data-theme', r)
        }
        mq.addEventListener('change', handler)
        return () => mq.removeEventListener('change', handler)
    }, [theme])

    const setTheme = useCallback((t: ThemeMode) => {
        setThemeState(t)
        window.api.store.set('theme', t).catch(() => { })
    }, [])

    return (
        <ThemeContext.Provider value={{ theme, resolved, setTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme(): ThemeContextValue {
    return useContext(ThemeContext)
}
