// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7
import React, { useState, useCallback } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import { formatCountdown } from '@shared/timeUtils'
import { validateCountdownMinutes } from '@shared/validators'

const PRESETS = [
    { label: '30 分钟', minutes: 30 },
    { label: '1 小时', minutes: 60 },
    { label: '2 小时', minutes: 120 }
]

export function CountdownTab(): React.JSX.Element {
    const [selectedPreset, setSelectedPreset] = useState<number | null>(null)
    const [customInput, setCustomInput] = useState('')
    const [inputError, setInputError] = useState('')

    const handleComplete = useCallback(() => {
        window.api.notify.show('倒计时结束', '您设定的倒计时已结束！').catch(() => { })
    }, [])

    const { state, setDuration, start, pause, resume, reset } = useCountdown(handleComplete)
    const { status, remainingMs, totalMs } = state

    // Requirements 2.1: preset buttons
    const handlePreset = (minutes: number): void => {
        if (status !== 'idle') return
        setSelectedPreset(minutes)
        setCustomInput('')
        setInputError('')
        setDuration(minutes * 60 * 1000)
    }

    // Requirements 2.2: custom input
    const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setCustomInput(e.target.value)
        setInputError('')
        setSelectedPreset(null)
    }

    const handleCustomApply = (): void => {
        const parsed = parseInt(customInput, 10)
        const result = validateCountdownMinutes(parsed)
        if (!result.valid) {
            setInputError(result.error ?? '输入无效')
            return
        }
        setInputError('')
        setDuration(parsed * 60 * 1000)
    }

    const handleCustomKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === 'Enter') handleCustomApply()
    }

    const displayMs = status === 'idle' ? totalMs : remainingMs

    return (
        <div className="countdown-tab">
            <p className="tab-title">倒计时</p>

            {/* Requirements 2.1: preset buttons */}
            <div className="preset-buttons" role="group" aria-label="预设时长">
                {PRESETS.map(p => (
                    <button
                        key={p.minutes}
                        className={`preset-btn${selectedPreset === p.minutes ? ' selected' : ''}`}
                        onClick={() => handlePreset(p.minutes)}
                        disabled={status !== 'idle'}
                        aria-pressed={selectedPreset === p.minutes}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            {/* Requirements 2.2 & 2.7: custom input with validation */}
            <div className="custom-input-row">
                <input
                    type="number"
                    min={1}
                    max={1440}
                    value={customInput}
                    onChange={handleCustomChange}
                    onKeyDown={handleCustomKeyDown}
                    onBlur={handleCustomApply}
                    placeholder="分钟"
                    className={inputError ? 'error' : ''}
                    disabled={status !== 'idle'}
                    aria-label="自定义分钟数"
                    aria-invalid={!!inputError}
                    aria-describedby={inputError ? 'countdown-error' : undefined}
                />
                <label>分钟</label>
            </div>
            {inputError && (
                <p className="error-text" id="countdown-error" role="alert">
                    {inputError}
                </p>
            )}

            {/* Requirements 2.3: time display */}
            <div className="time-display" aria-live="polite" aria-label={`剩余时间 ${formatCountdown(displayMs)}`}>
                {formatCountdown(displayMs)}
            </div>

            <div className="control-bar">
                {status === 'idle' && (
                    <button
                        className="btn btn-primary"
                        onClick={start}
                        disabled={totalMs === 0}
                        aria-label="启动倒计时"
                    >
                        启动
                    </button>
                )}
                {status === 'running' && (
                    <button className="btn" onClick={pause} aria-label="暂停倒计时">
                        暂停
                    </button>
                )}
                {status === 'paused' && (
                    <button className="btn btn-primary" onClick={resume} aria-label="继续倒计时">
                        继续
                    </button>
                )}
                {status !== 'idle' && (
                    <button className="btn" onClick={reset} aria-label="重置倒计时">
                        重置
                    </button>
                )}
            </div>
        </div>
    )
}
