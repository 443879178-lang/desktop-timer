import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { validateCountdownMinutes, validateReminder } from './validators'

// **Feature: desktop-timer, Property 3: 倒计时自定义输入边界拒绝**
// **Validates: Requirements 2.7**
describe('validateCountdownMinutes', () => {
    it('Property 3: rejects integers outside 1–1440', () => {
        fc.assert(
            fc.property(
                fc.oneof(
                    fc.integer({ max: 0 }),
                    fc.integer({ min: 1441 })
                ),
                (input) => {
                    const result = validateCountdownMinutes(input)
                    return result.valid === false && typeof result.error === 'string'
                }
            ),
            { numRuns: 100 }
        )
    })

    it('Property 3: accepts integers in range 1–1440', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 1440 }),
                (input) => {
                    const result = validateCountdownMinutes(input)
                    return result.valid === true
                }
            ),
            { numRuns: 100 }
        )
    })
})

// **Feature: desktop-timer, Property 6: 事件提醒过去时刻拒绝**
// **Validates: Requirements 3.6**
// **Feature: desktop-timer, Property 7: 事件提醒空描述拒绝**
// **Validates: Requirements 3.7**
describe('validateReminder', () => {
    it('Property 6: rejects triggerAt <= now', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 1_000_000 }),
                fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
                (offset, description) => {
                    const now = 1_000_000_000_000
                    const triggerAt = now - offset // strictly in the past or equal
                    const result = validateReminder(description, triggerAt, now)
                    return result.valid === false && typeof result.error === 'string'
                }
            ),
            { numRuns: 100 }
        )
    })

    it('Property 6: also rejects triggerAt === now', () => {
        const now = Date.now()
        const result = validateReminder('test event', now, now)
        expect(result.valid).toBe(false)
    })

    it('Property 7: rejects whitespace-only descriptions', () => {
        fc.assert(
            fc.property(
                // generate strings composed only of whitespace characters
                fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1, maxLength: 50 }),
                (description) => {
                    const now = 1_000_000_000_000
                    const triggerAt = now + 60_000
                    const result = validateReminder(description, triggerAt, now)
                    return result.valid === false && typeof result.error === 'string'
                }
            ),
            { numRuns: 100 }
        )
    })

    it('accepts valid reminder', () => {
        const now = 1_000_000_000_000
        const result = validateReminder('Team meeting', now + 3600_000, now)
        expect(result.valid).toBe(true)
    })

    it('rejects description longer than 100 characters', () => {
        const now = 1_000_000_000_000
        const result = validateReminder('a'.repeat(101), now + 3600_000, now)
        expect(result.valid).toBe(false)
    })
})
