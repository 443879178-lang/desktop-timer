import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
    createCountdownSnapshot,
    applySetDuration,
    applyCountdownStart,
    applyCountdownPause,
    applyCountdownResume,
    applyCountdownReset,
    computeRemaining
} from './countdownLogic'

// **Feature: desktop-timer, Property 4: 倒计时剩余时间单调递减**
// **Validates: Requirements 2.3**
describe('Property 4: Countdown remaining time is monotonically decreasing', () => {
    it('for any running countdown, remaining at t2 <= remaining at t1 when t1 < t2', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 86_400_000 }), // totalMs: 1ms – 24h
                fc.integer({ min: 0, max: 43_200_000 }), // t1 offset from start
                fc.integer({ min: 1, max: 43_200_000 }), // delta between t1 and t2
                (totalMs, t1Offset, delta) => {
                    let snap = createCountdownSnapshot(totalMs)
                    snap = applyCountdownStart(snap, 0)

                    const remaining1 = computeRemaining(snap, t1Offset)
                    const remaining2 = computeRemaining(snap, t1Offset + delta)

                    return remaining2 <= remaining1
                }
            ),
            { numRuns: 100 }
        )
    })

    it('remaining never goes below zero', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 60_000 }),    // totalMs
                fc.integer({ min: 0, max: 120_000 }),   // elapsed (may exceed total)
                (totalMs, elapsed) => {
                    let snap = createCountdownSnapshot(totalMs)
                    snap = applyCountdownStart(snap, 0)
                    const remaining = computeRemaining(snap, elapsed)
                    return remaining >= 0
                }
            ),
            { numRuns: 100 }
        )
    })
})

// **Feature: desktop-timer, Property 5: 倒计时重置恢复起始值**
// **Validates: Requirements 2.6**
describe('Property 5: Countdown reset restores original total duration', () => {
    it('for any countdown with totalMs D, reset returns remainingMs === D and status === idle', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 86_400_000 }), // totalMs
                fc.integer({ min: 0, max: 43_200_000 }), // time elapsed before reset
                (totalMs, elapsed) => {
                    let snap = createCountdownSnapshot(totalMs)
                    snap = applyCountdownStart(snap, 0)
                    // Advance time by pausing at elapsed point
                    snap = applyCountdownPause(snap, elapsed)
                    // Now reset
                    snap = applyCountdownReset(snap)

                    return (
                        snap.state.remainingMs === totalMs &&
                        snap.state.totalMs === totalMs &&
                        snap.state.status === 'idle'
                    )
                }
            ),
            { numRuns: 100 }
        )
    })

    it('reset after setDuration restores the new total, not the old one', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 86_400_000 }),
                fc.integer({ min: 1, max: 86_400_000 }),
                (oldTotal, newTotal) => {
                    let snap = createCountdownSnapshot(oldTotal)
                    snap = applySetDuration(snap, newTotal)
                    snap = applyCountdownStart(snap, 0)
                    snap = applyCountdownReset(snap)

                    return snap.state.remainingMs === newTotal && snap.state.status === 'idle'
                }
            ),
            { numRuns: 100 }
        )
    })
})

describe('Countdown logic unit tests', () => {
    it('createCountdownSnapshot initialises with correct totalMs', () => {
        const snap = createCountdownSnapshot(60_000)
        expect(snap.state.totalMs).toBe(60_000)
        expect(snap.state.remainingMs).toBe(60_000)
        expect(snap.state.status).toBe('idle')
    })

    it('pause freezes remaining at the correct value', () => {
        let snap = createCountdownSnapshot(10_000)
        snap = applyCountdownStart(snap, 0)
        snap = applyCountdownPause(snap, 3_000)
        expect(snap.state.remainingMs).toBe(7_000)
        expect(snap.state.status).toBe('paused')
    })

    it('resume then pause accumulates correctly', () => {
        let snap = createCountdownSnapshot(10_000)
        snap = applyCountdownStart(snap, 0)
        snap = applyCountdownPause(snap, 3_000)   // 7000 remaining
        snap = applyCountdownResume(snap, 5_000)  // resume
        snap = applyCountdownPause(snap, 7_000)   // 2s more elapsed → 5000 remaining
        expect(snap.state.remainingMs).toBe(5_000)
    })
})
