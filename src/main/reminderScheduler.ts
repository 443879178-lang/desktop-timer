// Requirements: 3.4, 3.5
// Polls every 30 seconds, fires due reminders, notifies renderer via IPC.

import type { BrowserWindow } from 'electron'
import type { Reminder } from '../shared/types'

export type NotifyFn = (title: string, body: string) => void
export type GetRemindersFn = () => Reminder[]
export type SetRemindersFn = (reminders: Reminder[]) => void

export interface SchedulerDeps {
    getReminders: GetRemindersFn
    setReminders: SetRemindersFn
    notify: NotifyFn
    getWindow: () => BrowserWindow | null
}

const POLL_INTERVAL_MS = 30_000

let _intervalId: ReturnType<typeof setInterval> | null = null

/**
 * Start the reminder scheduler.
 * Polls every 30 seconds and triggers any due, un-triggered reminders.
 */
export function startScheduler(deps: SchedulerDeps): void {
    if (_intervalId !== null) return // already running

    _intervalId = setInterval(() => {
        tick(deps)
    }, POLL_INTERVAL_MS)
}

export function stopScheduler(): void {
    if (_intervalId !== null) {
        clearInterval(_intervalId)
        _intervalId = null
    }
}

/**
 * One poll cycle: find due reminders, fire them, mark as triggered.
 * Exported for unit testing. `now` defaults to Date.now().
 */
export function tick(deps: SchedulerDeps, now = Date.now()): void {
    const reminders = deps.getReminders()
    let changed = false

    const updated = reminders.map((r) => {
        if (!r.triggered && r.triggerAt <= now) {
            deps.notify('提醒', r.description)
            const win = deps.getWindow()
            if (win && !win.isDestroyed()) {
                win.webContents.send('reminder:triggered', r)
            }
            changed = true
            return { ...r, triggered: true }
        }
        return r
    })

    if (changed) {
        deps.setReminders(updated)
    }
}
