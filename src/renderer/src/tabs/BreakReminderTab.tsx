import React, { useState, useEffect } from 'react'
import { useIntervalReminder } from '../hooks/useIntervalReminder'

const INTERVAL_PRESETS = [
    { label: '15 分钟', minutes: 15 },
    { label: '30 分钟', minutes: 30 },
    { label: '45 分钟', minutes: 45 },
    { label: '1 小时', minutes: 60 },
    { label: '2 小时', minutes: 120 }
]

function formatNextTime(timestamp: number | null): string {
    if (!timestamp) return '--:--:--'
    const d = new Date(timestamp)
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function BreakReminderTab(): React.JSX.Element {
    const { state, start, stop, setIntervalMs, setMessage } = useIntervalReminder()
    const { status, intervalMs, message, nextTriggerAt } = state

    const [selectedPreset, setSelectedPreset] = useState<number | null>(30)
    const [customMin, setCustomMin] = useState('')
    const [editMsg, setEditMsg] = useState(message)

    useEffect(() => { setEditMsg(message) }, [message])

    const handlePreset = (minutes: number) => {
        if (status !== 'idle') return
        setSelectedPreset(minutes)
        setCustomMin('')
        setIntervalMs(minutes * 60 * 1000)
    }

    const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (status !== 'idle') return
        setCustomMin(e.target.value)
        setSelectedPreset(null)
    }

    const handleCustomApply = () => {
        if (status !== 'idle') return
        const parsed = parseInt(customMin, 10)
        if (!isNaN(parsed) && parsed > 0 && parsed <= 1440) {
            setIntervalMs(parsed * 60 * 1000)
            setSelectedPreset(parsed)
        }
    }

    const handleMsgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (status !== 'idle') return
        setEditMsg(e.target.value)
        setMessage(e.target.value)
    }

    // Refresh display every second
    const [, setTick] = useState(0)
    useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 1000)
        return () => clearInterval(id)
    }, [])

    return (
        <div className="breakreminder-tab">
            <p className="tab-title">摸鱼提醒</p>

            {/* Interval presets */}
            <div className="preset-buttons">
                {INTERVAL_PRESETS.map(p => (
                    <button
                        key={p.minutes}
                        className={`preset-btn${selectedPreset === p.minutes ? ' selected' : ''}`}
                        onClick={() => handlePreset(p.minutes)}
                        disabled={status !== 'idle'}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            {/* Custom interval with "每隔" label */}
            <div className="custom-input-row">
                <label className="custom-prefix-label">每隔</label>
                <input
                    type="number"
                    min={1}
                    max={1440}
                    value={customMin}
                    onChange={handleCustomChange}
                    onBlur={handleCustomApply}
                    onKeyDown={e => e.key === 'Enter' && handleCustomApply()}
                    placeholder="自定义"
                    disabled={status !== 'idle'}
                />
                <label>分钟</label>
            </div>

            {/* Message */}
            <div className="breakreminder-message-row">
                <input
                    type="text"
                    maxLength={100}
                    value={editMsg}
                    onChange={handleMsgChange}
                    placeholder="提醒内容（如：该休息一下了！）"
                    disabled={status !== 'idle'}
                />
            </div>

            {/* Next reminder time display */}
            <div className="time-display breakreminder-time-display">
                {status === 'running'
                    ? formatNextTime(nextTriggerAt)
                    : '--:--:--'
                }
            </div>
            <p className="breakreminder-next-label">
                {status === 'running' ? '下次提醒时间' : '设定间隔后点击启动'}
            </p>

            {/* Controls */}
            <div className="control-bar">
                {status === 'idle' ? (
                    <button className="btn btn-primary" onClick={start}>
                        启动
                    </button>
                ) : (
                    <button className="btn" onClick={stop}>
                        停止
                    </button>
                )}
            </div>
        </div>
    )
}