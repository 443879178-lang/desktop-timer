// Requirements: 1.1, 1.2, 1.3, 1.4
import { useState, useRef, useCallback, useEffect } from 'react'
import type { StopwatchState } from '@shared/types'
import {
    createSnapshot,
    applyStart,
    applyPause,
    applyResume,
    applyReset,
    computeElapsed,
    type StopwatchSnapshot
} from '@shared/stopwatchLogic'

export interface UseStopwatchReturn {
    state: StopwatchState
    start: () => void
    pause: () => void
    resume: () => void
    reset: () => void
}

export function useStopwatch(): UseStopwatchReturn {
    const [state, setState] = useState<StopwatchState>(createSnapshot().state)
    const snapRef = useRef<StopwatchSnapshot>(createSnapshot())
    const rafRef = useRef<number | null>(null)

    const tick = useCallback(() => {
        const now = performance.now()
        const elapsed = computeElapsed(snapRef.current, now)
        setState(prev => ({ ...prev, elapsedMs: elapsed }))
        rafRef.current = requestAnimationFrame(tick)
    }, [])

    // Requirements 1.1: start from zero
    const start = useCallback(() => {
        const now = performance.now()
        snapRef.current = applyStart(snapRef.current, now)
        setState(snapRef.current.state)
        rafRef.current = requestAnimationFrame(tick)
    }, [tick])

    // Requirements 1.2: pause and preserve elapsed
    const pause = useCallback(() => {
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current)
            rafRef.current = null
        }
        const now = performance.now()
        snapRef.current = applyPause(snapRef.current, now)
        setState(snapRef.current.state)
    }, [])

    // Requirements 1.3: resume from paused
    const resume = useCallback(() => {
        const now = performance.now()
        snapRef.current = applyResume(snapRef.current, now)
        setState(snapRef.current.state)
        rafRef.current = requestAnimationFrame(tick)
    }, [tick])

    // Requirements 1.4: reset to zero and idle
    const reset = useCallback(() => {
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current)
            rafRef.current = null
        }
        snapRef.current = applyReset(snapRef.current)
        setState(snapRef.current.state)
    }, [])

    useEffect(() => {
        return () => {
            if (rafRef.current !== null) {
                cancelAnimationFrame(rafRef.current)
            }
        }
    }, [])

    return { state, start, pause, resume, reset }
}
