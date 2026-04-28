import { useState, useRef, useCallback, useEffect } from 'react'

export interface IntervalReminderState {
    status: 'idle' | 'running'
    intervalMs: number
    message: string
    nextTriggerAt: number | null
}

export function useIntervalReminder() {
    const [state, setState] = useState<IntervalReminderState>({
        status: 'idle',
        intervalMs: 30 * 60 * 1000, // default 30 min
        message: '该休息一下了！起来活动活动吧',
        nextTriggerAt: null
    })

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const endTimeRef = useRef<number | null>(null)

    // Load saved settings on mount
    useEffect(() => {
        window.api.store.get('breakReminderInterval').then((val) => {
            if (typeof val === 'number') {
                setState(s => ({ ...s, intervalMs: val }))
            }
        }).catch(() => { })
        window.api.store.get('breakReminderMessage').then((val) => {
            if (typeof val === 'string' && val.length > 0) {
                setState(s => ({ ...s, message: val }))
            }
        }).catch(() => { })
    }, [])

    const tick = useCallback(() => {
        const now = Date.now()
        if (endTimeRef.current && now >= endTimeRef.current) {
            // Trigger notification
            setState(prev => {
                window.api.notify.show('🐟 摸鱼提醒', prev.message).catch(() => { })
                // Schedule next
                endTimeRef.current = now + prev.intervalMs
                return { ...prev, nextTriggerAt: endTimeRef.current }
            })
        }
    }, [])

    const start = useCallback(() => {
        const nextEnd = Date.now() + state.intervalMs
        endTimeRef.current = nextEnd
        setState(s => ({ ...s, status: 'running', nextTriggerAt: nextEnd }))

        // Tick every second to check
        timerRef.current = setInterval(tick, 1000)

        // Save settings
        window.api.store.set('breakReminderInterval', state.intervalMs).catch(() => { })
        window.api.store.set('breakReminderMessage', state.message).catch(() => { })
    }, [state.intervalMs, state.message, tick])

    const stop = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
        }
        endTimeRef.current = null
        setState(s => ({ ...s, status: 'idle', nextTriggerAt: null }))
    }, [])

    const setIntervalMs = useCallback((ms: number) => {
        setState(s => ({ ...s, intervalMs: ms }))
    }, [])

    const setMessage = useCallback((msg: string) => {
        setState(s => ({ ...s, message: msg }))
    }, [])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [])

    return { state, start, stop, setIntervalMs, setMessage }
}