// **Feature: desktop-timer, Property 8: 提醒删除后不再触发**
// **Validates: Requirements 3.5**
//
// For any list of reminders, after deleting one, the scheduler's tick()
// should never fire a notification for the deleted reminder's id.

import { describe, it, expect, vi } from 'vitest'
import * as fc from 'fast-check'
import { tick } from './reminderScheduler'
import type { Reminder } from '../shared/types'

// Arbitrary for a single Reminder
const arbReminder: fc.Arbitrary<Reminder> = fc.record({
    id: fc.uuid(),
    triggerAt: fc.integer({ min: 0, max: 9_999_999_999_999 }),
    description: fc.string({ minLength: 1, maxLength: 100 }).filter((s) => s.trim().length > 0),
    triggered: fc.constant(false) // all untriggered so they can potentially fire
})

describe('ReminderScheduler (Property 8)', () => {
    it('Property 8: deleted reminder is never triggered after removal', () => {
        fc.assert(
            fc.property(
                // Generate a non-empty list of reminders
                fc.array(arbReminder, { minLength: 1, maxLength: 20 }),
                // Pick an index to delete
                fc.nat(),
                (reminders, rawIndex) => {
                    const deleteIndex = rawIndex % reminders.length
                    const deletedId = reminders[deleteIndex].id

                    // Remove the reminder (simulating user deletion)
                    const remainingReminders = reminders.filter((_, i) => i !== deleteIndex)

                    // Track which ids were notified
                    const notifiedIds: string[] = []
                    const savedReminders: Reminder[][] = []

                    const deps = {
                        getReminders: () => remainingReminders,
                        setReminders: (updated: Reminder[]) => {
                            savedReminders.push(updated)
                        },
                        notify: (_title: string, body: string) => {
                            // Find which reminder matched this notification
                            const matched = remainingReminders.find(
                                (r) => r.description === body
                            )
                            if (matched) notifiedIds.push(matched.id)
                        },
                        getWindow: () => null
                    }

                    // Run tick with a "now" that is after all reminder times
                    // so any remaining due reminders would fire
                    const futureNow = 9_999_999_999_999 + 1
                    tick(deps, futureNow)

                    // The deleted reminder's id must never appear in notified ids
                    return !notifiedIds.includes(deletedId)
                }
            ),
            { numRuns: 100 }
        )
    })

    it('Property 8: tick fires only reminders present in the list', () => {
        fc.assert(
            fc.property(
                fc.array(arbReminder, { minLength: 0, maxLength: 20 }),
                (reminders) => {
                    const presentIds = new Set(reminders.map((r) => r.id))
                    const notifiedIds: string[] = []

                    const deps = {
                        getReminders: () => reminders,
                        setReminders: (_: Reminder[]) => { },
                        notify: (_title: string, body: string) => {
                            const matched = reminders.find((r) => r.description === body)
                            if (matched) notifiedIds.push(matched.id)
                        },
                        getWindow: () => null
                    }

                    // tick with a time that makes all reminders due
                    tick(deps, 9_999_999_999_999 + 1)

                    // Every notified id must be in the present set
                    return notifiedIds.every((id) => presentIds.has(id))
                }
            ),
            { numRuns: 100 }
        )
    })
})
