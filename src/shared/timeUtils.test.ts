import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { formatStopwatch, formatCountdown } from './timeUtils'

// **Feature: desktop-timer, Property 10: 时间格式化输出格式正确**
// **Validates: Requirements 1.5**
describe('formatStopwatch', () => {
    it('Property 10: output matches HH:MM:SS.mm format', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 86400000 * 10 }), // up to 10 days in ms
                (ms) => {
                    const result = formatStopwatch(ms)
                    // Regex: HH:MM:SS.mm where HH can be any number of digits (at least 2)
                    const regex = /^\d{2,}:\d{2}:\d{2}\.\d{2}$/
                    return regex.test(result)
                }
            ),
            { numRuns: 100 }
        )
    })

    it('formats zero correctly', () => {
        expect(formatStopwatch(0)).toBe('00:00:00.00')
    })

    it('formats 1 second correctly', () => {
        expect(formatStopwatch(1000)).toBe('00:00:01.00')
    })

    it('formats 1 minute correctly', () => {
        expect(formatStopwatch(60000)).toBe('00:01:00.00')
    })

    it('formats 1 hour correctly', () => {
        expect(formatStopwatch(3600000)).toBe('01:00:00.00')
    })

    it('formats with centiseconds', () => {
        expect(formatStopwatch(1234)).toBe('00:00:01.23')
    })
})

describe('formatCountdown', () => {
    it('output matches HH:MM:SS format', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 86400000 * 10 }), // up to 10 days in ms
                (ms) => {
                    const result = formatCountdown(ms)
                    const regex = /^\d{2,}:\d{2}:\d{2}$/
                    return regex.test(result)
                }
            ),
            { numRuns: 100 }
        )
    })

    it('formats zero correctly', () => {
        expect(formatCountdown(0)).toBe('00:00:00')
    })

    it('formats 1 second correctly', () => {
        expect(formatCountdown(1000)).toBe('00:00:01')
    })

    it('formats 30 minutes correctly', () => {
        expect(formatCountdown(30 * 60 * 1000)).toBe('00:30:00')
    })

    it('rounds up partial seconds', () => {
        expect(formatCountdown(1500)).toBe('00:00:02')
    })
})
