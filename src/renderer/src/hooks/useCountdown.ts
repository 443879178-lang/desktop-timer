// Requirements: 2.2, 2.3, 2.4, 2.5, 2.6
import { useState, useRef, useCallback, useEffect } from 'react'
import type { CountdownState } from '@shared/types'
import {
    createCountdownSnapshot,
    applySetDuration,
    applyCountdownStart,
    applyCountdownPause,
    applyCountdownResume,
    applyCountdownReset,
    computeRemaining,
    type CountdownSnapshot
} from '@shared/countdownLogic'

export interface UseCountdownReturn {
    state: CountdownState
    setDuration: (totalMs: number) => void
    start: () => void
    pause: () => void
    resume: () => void
    reset: () => void
}

export function useCountdown(onComplete?: () => void): UseCountdownReturn {
    const [state, setState] = useState<CountdownState>(createCountdownSnapshot().state)
    const snapRef = useRef<CountdownSnapshot>(createCountdownSnapshot())
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

    const clearTimer = useCallback(() => {
        if (intervalRef.current !== null) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
        }
    }, [])

    // Requirements 2.3: tick every second, stop at zero
    const startTicking = useCallback(() => {
        clearTimer()
        intervalRef.current = setInterval(() => {
            const now = Date.now()
            const remaining = computeRemaining(snapRef.current, now)
            if (remaining <= 0) {
                // Requirements 2.4: stop and notify on zero
                clearTimer()
                snapRef.current = {
                    ...snapRef.current,
                    state: { ...snapRef.current.state, status: 'idle', remainingMs: 0 },
                    segmentStart: null
                }
                setState(snapRef.current.state)
                onComplete?.()
            } else {
                setState(prev => ({ ...prev, remainingMs: remaining }))
            }
        }, 1000)
    }, [clearTimer, onComplete])

    // Requirements 2.2: set duration (only when idle)
    const setDuration = useCallback((totalMs: number) => {
        snapRef.current = applySetDuration(snapRef.current, totalMs)
        setState(snapRef.current.state)
    }, [])

    // Requirements 2.3: start countdown
    const start = useCallback(() => {
        const now = Date.now()
        snapRef.current = applyCountdownStart(snapRef.current, now)
        setState(snapRef.current.state)
        startTicking()
    }, [startTicking])

    // Requirements 2.5: pause
    const pause = useCallback(() => {
        clearTimer()
        const now = Date.now()
        snapRef.current = applyCountdownPause(snapRef.current, now)
        setState(snapRef.current.state)
    }, [clearTimer])

    // Requirements 2.5: resume
    const resume = useCallback(() => {
        const now = Date.now()
        snapRef.current = applyCountdownResume(snapRef.current, now)
        setState(snapRef.current.state)
        startTicking()
    }, [startTicking])

    // Requirements 2.6: reset to original total
    const reset = useCallback(() => {
        clearTimer()
        snapRef.current = applyCountdownReset(snapRef.current)
        setState(snapRef.current.state)
    }, [clearTimer])

    useEffect(() => {
        return () => clearTimer()
    }, [clearTimer])

    return { state, setDuration, start, pause, resume, reset }
}
