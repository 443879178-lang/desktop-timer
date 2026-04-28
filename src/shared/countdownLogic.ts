// Pure state-machine logic for the countdown, decoupled from React/setInterval.
// Requirements: 2.2, 2.3, 2.4, 2.5, 2.6

import type { CountdownState } from './types'

export interface CountdownSnapshot {
    state: CountdownState
    /** The total duration set for this countdown (ms) */
    totalMs: number
    /** Remaining ms at the moment the current running segment started */
    remainingAtSegmentStart: number
    /** Date.now() value when the current segment started, or null */
    segmentStart: number | null
}

export function createCountdownSnapshot(totalMs = 0): CountdownSnapshot {
    return {
        state: { status: 'idle', totalMs, remainingMs: totalMs, startTimestamp: null },
        totalMs,
        remainingAtSegmentStart: totalMs,
        segmentStart: null
    }
}

/** Set a new total duration (only valid when idle). Requirements 2.2 */
export function applySetDuration(snap: CountdownSnapshot, totalMs: number): CountdownSnapshot {
    return createCountdownSnapshot(totalMs)
}

/** Start counting down. Requirements 2.3 */
export function applyCountdownStart(snap: CountdownSnapshot, now: number): CountdownSnapshot {
    return {
        ...snap,
        state: { ...snap.state, status: 'running', startTimestamp: now },
        remainingAtSegmentStart: snap.state.remainingMs,
        segmentStart: now
    }
}

/** Pause: freeze remaining at current value. Requirements 2.5 */
export function applyCountdownPause(snap: CountdownSnapshot, now: number): CountdownSnapshot {
    const remaining = computeRemaining(snap, now)
    return {
        ...snap,
        state: { ...snap.state, status: 'paused', remainingMs: remaining, startTimestamp: null },
        remainingAtSegmentStart: remaining,
        segmentStart: null
    }
}

/** Resume from paused. Requirements 2.5 */
export function applyCountdownResume(snap: CountdownSnapshot, now: number): CountdownSnapshot {
    return {
        ...snap,
        state: { ...snap.state, status: 'running', startTimestamp: now },
        remainingAtSegmentStart: snap.state.remainingMs,
        segmentStart: now
    }
}

/** Reset to the original total duration and idle. Requirements 2.6 */
export function applyCountdownReset(snap: CountdownSnapshot): CountdownSnapshot {
    return createCountdownSnapshot(snap.totalMs)
}

/** Compute current remainingMs given a running snapshot and current time. */
export function computeRemaining(snap: CountdownSnapshot, now: number): number {
    if (snap.segmentStart !== null) {
        const elapsed = now - snap.segmentStart
        return Math.max(0, snap.remainingAtSegmentStart - elapsed)
    }
    return snap.state.remainingMs
}
