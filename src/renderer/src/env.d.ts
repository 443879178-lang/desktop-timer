/// <reference types="vite/client" />

import type { Reminder, AppConfig } from '@shared/types'

interface ElectronAPI {
    store: {
        get: (key: keyof AppConfig) => Promise<AppConfig[keyof AppConfig]>
        set: (key: keyof AppConfig, value: AppConfig[keyof AppConfig]) => Promise<void>
    }
    notify: {
        show: (title: string, body: string) => Promise<void>
    }
    window: {
        setAlwaysOnTop: (flag: boolean) => Promise<void>
        minimize: () => Promise<void>
        close: () => Promise<void>
    }
    onReminderTriggered: (callback: (reminder: Reminder) => void) => void
}

declare global {
    interface Window {
        api: ElectronAPI
    }
}
