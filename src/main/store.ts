// Requirements: 4.5, 5.2
// Wraps electron-store to persist AppConfig in the same directory as the executable.

import Store from 'electron-store'
import { app } from 'electron'
import { join } from 'path'
import type { AppConfig } from '../shared/types'

const defaultConfig: AppConfig = {
    theme: 'system',
    alwaysOnTop: true,
    windowBounds: { x: 100, y: 100, width: 400, height: 600 },
    reminders: [],
    breakReminderInterval: 30 * 60 * 1000,
    breakReminderMessage: '该休息一下了！起来活动活动吧 🐟'
}

// Point data directory to the executable's sibling directory (portable mode).
// electron-builder sets PORTABLE_EXECUTABLE_DIR for portable builds — use it
// when available. Fall back to process.execPath dirname for other packaged
// scenarios, and app.getPath('userData') in dev.
// Requirement 5.2: all user data stored alongside the executable.
function getDataPath(): string {
    if (process.env.PORTABLE_EXECUTABLE_DIR) {
        return process.env.PORTABLE_EXECUTABLE_DIR
    }
    if (app.isPackaged) {
        return join(process.execPath, '..')
    }
    return app.getPath('userData')
}

let _store: Store<AppConfig> | null = null

function getStore(): Store<AppConfig> {
    if (!_store) {
        _store = new Store<AppConfig>({
            name: 'config',
            cwd: getDataPath(),
            defaults: defaultConfig
        })
    }
    return _store
}

export function getConfig<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return getStore().get(key)
}

export function setConfig<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void {
    getStore().set(key, value)
}

export function getAllConfig(): AppConfig {
        const store = getStore()
        return {
            theme: store.get('theme'),
            alwaysOnTop: store.get('alwaysOnTop'),
            windowBounds: store.get('windowBounds'),
            reminders: store.get('reminders'),
            breakReminderInterval: store.get('breakReminderInterval'),
            breakReminderMessage: store.get('breakReminderMessage')
        }
}

export function setAllConfig(config: AppConfig): void {
    const store = getStore()
    store.set('theme', config.theme)
    store.set('alwaysOnTop', config.alwaysOnTop)
    store.set('windowBounds', config.windowBounds)
    store.set('reminders', config.reminders)
    store.set('breakReminderInterval', config.breakReminderInterval)
    store.set('breakReminderMessage', config.breakReminderMessage)
}

/** Exposed for testing: reset the singleton so tests can inject a fresh store. */
export function _resetStoreForTest(): void {
    _store = null
}
