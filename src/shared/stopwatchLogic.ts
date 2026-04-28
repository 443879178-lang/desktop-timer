// Pure state-machine logic for the stopwatch, decoupled from React/RAF.
// Requirements: 1.1, 1.2, 1.3, 1.4

import type { StopwatchState } from './types'

export interface StopwatchSnapshot {
    state: StopwatchState
    /** Accumulated ms before the current running segment */
    accumulated: number
    /** performance.now() value when the current segment started, or null */
    segmentStart: number | null
}

export function createSnapshot(): StopwatchSnapshot {
    return {
        state: { status: 'idle', elapsedMs: 0, startTimestamp: null },
        accumulated: 0,
        segmentStart: null
    }
}

/** Start from zero. now = performance.now() */
export function applyStart(snap: StopwatchSnapshot, now: number): StopwatchSnapshot {
    return {
        state: { status: 'running', elapsedMs: 0, startTimestamp: now },
        accumulated: 0,
        segmentStart: now
    }
}

/** Pause: freeze elapsed at accumulated + (now - segmentStart). Requirements 1.2 */
export function applyPause(snap: StopwatchSnapshot, now: number): StopwatchSnapshot {
    const elapsed =
        snap.segmentStart !== null
            ? snap.accumulated + (now - snap.segmentStart)
            : snap.accumulated
    return {
        state: { status: 'paused', elapsedMs: elapsed, startTimestamp: null },
        accumulated: elapsed,
        segmentStart: null
    }
}

/** Resume from paused. Requirements 1.3 */
export function applyResume(snap: StopwatchSnapshot, now: number): StopwatchSnapshot {
    return {
        state: { ...snap.state, status: 'running', startTimestamp: now },
        accumulated: snap.accumulated,
        segmentStart: now
    }
}

/** Reset to zero and idle. Requirements 1.4 */
export function applyReset(_snap: StopwatchSnapshot): StopwatchSnapshot {
    return createSnapshot()
}

/** Compute current elapsedMs given a running snapshot and current time. */
export function computeElapsed(snap: StopwatchSnapshot, now: number): number {
    if (snap.segmentStart !== null) {
        return snap.accumulated + (now - snap.segmentStart)
    }
    return snap.accumulated
}
