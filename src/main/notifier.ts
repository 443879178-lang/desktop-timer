// Requirements: 3.4
// Sends system notifications using Electron's Notification API.

import { Notification } from 'electron'

/**
 * Show a system notification.
 * Falls back silently if the platform doesn't support notifications.
 */
export function showNotification(title: string, body: string): void {
    if (!Notification.isSupported()) {
        console.warn('[notifier] System notifications not supported on this platform.')
        return
    }
    const notification = new Notification({ title, body })
    notification.show()
}
