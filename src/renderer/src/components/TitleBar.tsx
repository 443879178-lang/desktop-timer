// Requirements: 4.2, 4.3
import React, { useState, useEffect } from 'react'
import { useTheme } from '../ThemeContext'

export function TitleBar(): React.JSX.Element {
    const { theme, setTheme } = useTheme()
    const [alwaysOnTop, setAlwaysOnTop] = useState(true)

    // Load persisted alwaysOnTop setting (Requirements: 4.5)
    useEffect(() => {
        window.api.store.get('alwaysOnTop').then((val) => {
            if (typeof val === 'boolean') setAlwaysOnTop(val)
        }).catch(() => { })
    }, [])

    const toggleAlwaysOnTop = (): void => {
        const next = !alwaysOnTop
        console.log('[TitleBar] toggleAlwaysOnTop:', alwaysOnTop, '->', next)
        setAlwaysOnTop(next)
        window.api.window.setAlwaysOnTop(next).then(() => {
            console.log('[TitleBar] setAlwaysOnTop IPC resolved, value:', next)
        }).catch((err: Error) => {
            console.error('[TitleBar] setAlwaysOnTop IPC error:', err)
        })
    }

    const cycleTheme = (): void => {
        const order = ['light', 'dark', 'system'] as const
        const idx = order.indexOf(theme)
        setTheme(order[(idx + 1) % order.length])
    }

    const themeIcon = theme === 'light' ? '☀️' : theme === 'dark' ? '🌙' : '🖥'

    return (
        <div className="title-bar">
            <div className="title-bar-left">
                <button
                    className={`title-bar-btn${alwaysOnTop ? ' active' : ''}`}
                    onClick={toggleAlwaysOnTop}
                    title={alwaysOnTop ? '取消置顶' : '窗口置顶'}
                    aria-label={alwaysOnTop ? '取消置顶' : '窗口置顶'}
                    aria-pressed={alwaysOnTop}
                >
                    📌
                </button>
                <button
                    className="title-bar-btn"
                    onClick={cycleTheme}
                    title={`当前主题: ${theme}`}
                    aria-label={`切换主题，当前: ${theme}`}
                >
                    {themeIcon}
                </button>
            </div>
            <span className="title-bar-title">
                Desktop Timer <span className="title-bar-author">by Joker</span>
            </span>
            <div className="title-bar-right">
                <button
                    className="title-bar-btn"
                    onClick={() => window.api.window.minimize()}
                    title="最小化"
                    aria-label="最小化"
                >
                    ─
                </button>
                <button
                    className="title-bar-btn close"
                    onClick={() => window.api.window.close()}
                    title="关闭"
                    aria-label="关闭"
                >
                    ✕
                </button>
            </div>
        </div>
    )
}
