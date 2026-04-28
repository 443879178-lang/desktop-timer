// Requirements: 1.1, 2.1, 3.1

export interface Reminder {
    id: string           // UUID
    triggerAt: number    // Unix timestamp (ms)
    description: string  // 1–100 characters
    triggered: boolean
}

export interface AppConfig {
    theme: 'light' | 'dark' | 'system'
    alwaysOnTop: boolean
    windowBounds: { x: number; y: number; width: number; height: number }
    reminders: Reminder[]
    breakReminderInterval: number
    breakReminderMessage: string
}

export interface StopwatchState {
    status: 'idle' | 'running' | 'paused'
    elapsedMs: number
    startTimestamp: number | null
}

export interface CountdownState {
    status: 'idle' | 'running' | 'paused'
    totalMs: number
    remainingMs: number
    startTimestamp: number | null
}
