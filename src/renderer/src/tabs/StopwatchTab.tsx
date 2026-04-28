// Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
import React from 'react'
import { useStopwatch } from '../hooks/useStopwatch'
import { formatStopwatch } from '@shared/timeUtils'

export function StopwatchTab(): React.JSX.Element {
    const { state, start, pause, resume, reset } = useStopwatch()
    const { status, elapsedMs } = state

    return (
        <div className="stopwatch-tab">
            <p className="tab-title">秒表</p>
            {/* Requirements 1.5: HH:MM:SS.mm display */}
            <div className="time-display" aria-live="polite" aria-label={`已计时 ${formatStopwatch(elapsedMs)}`}>
                {formatStopwatch(elapsedMs)}
            </div>
            <div className="control-bar">
                {status === 'idle' && (
                    <button className="btn btn-primary" onClick={start} aria-label="启动秒表">
                        启动
                    </button>
                )}
                {status === 'running' && (
                    <button className="btn" onClick={pause} aria-label="暂停秒表">
                        暂停
                    </button>
                )}
                {status === 'paused' && (
                    <button className="btn btn-primary" onClick={resume} aria-label="继续秒表">
                        继续
                    </button>
                )}
                {status !== 'idle' && (
                    <button className="btn" onClick={reset} aria-label="重置秒表">
                        重置
                    </button>
                )}
            </div>
        </div>
    )
}
