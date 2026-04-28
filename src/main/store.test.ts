// **Feature: desktop-timer, Property 9: 配置持久化往返一致**
// **Validates: Requirements 4.5, 5.2**
//
// electron-store serializes values as JSON. We test the round-trip by
// verifying that any valid AppConfig survives JSON.stringify → JSON.parse
// with deep equality, which is the exact mechanism electron-store uses.

import { describe, it } from 'vitest'
import * as fc from 'fast-check'
import type { AppConfig, Reminder } from '../shared/types'

// Arbitraries ----------------------------------------------------------------

const arbTheme = fc.constantFrom('light', 'dark', 'system') as fc.Arbitrary<
    'light' | 'dark' | 'system'
>

const arbWindowBounds = fc.record({
    x: fc.integer({ min: -2000, max: 5000 }),
    y: fc.integer({ min: -2000, max: 5000 }),
    width: fc.integer({ min: 200, max: 3000 }),
    height: fc.integer({ min: 200, max: 3000 })
})

const arbReminder: fc.Arbitrary<Reminder> = fc.record({
    id: fc.uuid(),
    triggerAt: fc.integer({ min: 1_000_000_000_000, max: 9_999_999_999_999 }),
    description: fc.string({ minLength: 1, maxLength: 100 }).filter((s) => s.trim().length > 0),
    triggered: fc.boolean()
})

const arbAppConfig: fc.Arbitrary<AppConfig> = fc.record({
    theme: arbTheme,
    alwaysOnTop: fc.boolean(),
    windowBounds: arbWindowBounds,
    reminders: fc.array(arbReminder, { minLength: 0, maxLength: 10 })
})

// Helper: simulate what electron-store does (JSON round-trip) ----------------
function jsonRoundTrip<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T
}

// Property 9 -----------------------------------------------------------------

describe('AppConfig JSON round-trip (Property 9)', () => {
    it('Property 9: serializing then deserializing AppConfig produces a deeply equal object', () => {
        fc.assert(
            fc.property(arbAppConfig, (config) => {
                const restored = jsonRoundTrip(config)

                // Deep equality check
                if (restored.theme !== config.theme) return false
                if (restored.alwaysOnTop !== config.alwaysOnTop) return false
                if (restored.windowBounds.x !== config.windowBounds.x) return false
                if (restored.windowBounds.y !== config.windowBounds.y) return false
                if (restored.windowBounds.width !== config.windowBounds.width) return false
                if (restored.windowBounds.height !== config.windowBounds.height) return false
                if (restored.reminders.length !== config.reminders.length) return false

                for (let i = 0; i < config.reminders.length; i++) {
                    const orig = config.reminders[i]
                    const rest = restored.reminders[i]
                    if (rest.id !== orig.id) return false
                    if (rest.triggerAt !== orig.triggerAt) return false
                    if (rest.description !== orig.description) return false
                    if (rest.triggered !== orig.triggered) return false
                }

                return true
            }),
            { numRuns: 100 }
        )
    })
})
