import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
    createSnapshot,
    applyStart,
    applyPause,
    applyResume,
    applyReset,
    computeElapsed
} from './stopwatchLogic'

// **Feature: desktop-timer, Property 1: 秒表暂停保留时长**
// **Validates: Requirements 1.2**
describe('Property 1: Stopwatch pause preserves elapsed time', () => {
    it('pausing after running T ms preserves elapsedMs = T', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 10_000_000 }), // arbitrary elapsed ms
                (elapsedMs) => {
                    // Simulate: start at t=0, then pause at t=elapsedMs
                    let snap = createSnapshot()
                    snap = applyStart(snap, 0)
                    snap = applyPause(snap, elapsedMs)

                    // After pause, elapsedMs should equal the time that passed
                    return snap.state.elapsedMs === elapsedMs && snap.state.status === 'paused'
                }
            ),
            { numRuns: 100 }
        )
    })

    it('pausing, then resuming, then pausing again preserves total elapsed', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 5_000_000 }),
                fc.integer({ min: 0, max: 5_000_000 }),
                (t1, t2) => {
                    let snap = createSnapshot()
                    snap = applyStart(snap, 0)
                    snap = applyPause(snap, t1)
                    const elapsed1 = snap.state.elapsedMs

                    snap = applyResume(snap, t1 + 1000) // resume 1s later
                    snap = applyPause(snap, t1 + 1000 + t2)
                    const elapsed2 = snap.state.elapsedMs

                    // Total elapsed should be t1 + t2
                    return elapsed1 === t1 && elapsed2 === t1 + t2
                }
            ),
            { numRuns: 100 }
        )
    })
})

// **Feature: desktop-timer, Property 2: 秒表重置归零**
// **Validates: Requirements 1.4**
describe('Property 2: Stopwatch reset returns to zero', () => {
    it('reset from any state returns elapsedMs=0 and status=idle', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 10_000_000 }),
                fc.constantFrom('running', 'paused'),
                (elapsedMs, statusBefore) => {
                    let snap = createSnapshot()
                    snap = applyStart(snap, 0)

                    if (statusBefore === 'paused') {
                        snap = applyPause(snap, elapsedMs)
                    } else {
                        // running: just advance time
                        snap.accumulated = elapsedMs
                        snap.segmentStart = 0
                        snap.state.elapsedMs = elapsedMs
                        snap.state.status = 'running'
                    }

                    snap = applyReset(snap)

                    return (
                        snap.state.elapsedMs === 0 &&
                        snap.state.status === 'idle' &&
                        snap.accumulated === 0 &&
                        snap.segmentStart === null
                    )
                }
            ),
            { numRuns: 100 }
        )
    })

    it('reset from idle remains idle with elapsedMs=0', () => {
        const snap = createSnapshot()
        const reset = applyReset(snap)
        expect(reset.state.status).toBe('idle')
        expect(reset.state.elapsedMs).toBe(0)
    })
})

describe('Stopwatch logic unit tests', () => {
    it('start sets status to running and elapsedMs to 0', () => {
        const snap = applyStart(createSnapshot(), 1000)
        expect(snap.state.status).toBe('running')
        expect(snap.state.elapsedMs).toBe(0)
        expect(snap.segmentStart).toBe(1000)
    })

    it('computeElapsed calculates correctly for running stopwatch', () => {
        let snap = createSnapshot()
        snap = applyStart(snap, 0)
        const elapsed = computeElapsed(snap, 5000)
        expect(elapsed).toBe(5000)
    })

    it('resume from paused continues from accumulated time', () => {
        let snap = createSnapshot()
        snap = applyStart(snap, 0)
        snap = applyPause(snap, 3000)
        snap = applyResume(snap, 4000)
        const elapsed = computeElapsed(snap, 6000)
        expect(elapsed).toBe(3000 + 2000) // 3s paused + 2s running
    })
})
