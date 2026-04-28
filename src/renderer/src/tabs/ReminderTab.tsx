// Requirements: 3.1, 3.2, 3.3, 3.5, 3.6, 3.7
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { validateReminder } from '@shared/validators'
import type { Reminder } from '@shared/types'
import { v4 as uuidv4 } from 'uuid'

export function ReminderTab(): React.JSX.Element {
    const [reminders, setReminders] = useState<Reminder[]>([])
    const [datetime, setDatetime] = useState('')
    const [description, setDescription] = useState('')
    const [formError, setFormError] = useState('')
    const datetimeRef = useRef<HTMLInputElement>(null)

    // Load reminders from store
    useEffect(() => {
        window.api.store.get('reminders').then((data) => {
            if (Array.isArray(data)) setReminders(data)
        }).catch(() => { })
    }, [])

    // Listen for triggered reminders
    useEffect(() => {
        window.api.onReminderTriggered((reminder: unknown) => {
            // Refresh list after a reminder triggers
            window.api.store.get('reminders').then((data) => {
                if (Array.isArray(data)) setReminders(data)
            }).catch(() => { })
        })
    }, [])

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault()
        setFormError('')

        if (!datetime) {
            setFormError('请选择提醒时刻')
            return
        }

        const triggerAt = new Date(datetime).getTime()
        const now = Date.now()

        // Requirements 3.6, 3.7: validation
        const result = validateReminder(description, triggerAt, now)
        if (!result.valid) {
            setFormError(result.error ?? '输入无效')
            return
        }

        const newReminder: Reminder = {
            id: uuidv4(),
            triggerAt,
            description: description.trim(),
            triggered: false
        }

        const updated = [...reminders, newReminder]
        setReminders(updated)
        window.api.store.set('reminders', updated).catch(() => { })

        // Clear form
        setDatetime('')
        setDescription('')
    }, [datetime, description, reminders])

    const handleDelete = useCallback((id: string) => {
        const updated = reminders.filter(r => r.id !== id)
        setReminders(updated)
        window.api.store.set('reminders', updated).catch(() => { })
    }, [reminders])

    const formatDateTime = (timestamp: number): string => {
        const d = new Date(timestamp)
        return d.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Sort reminders by trigger time
    const sortedReminders = [...reminders].sort((a, b) => a.triggerAt - b.triggerAt)

    return (
        <div className="reminder-tab">
            <p className="tab-title">事件提醒</p>

            {/* Requirements 3.1, 3.2: form */}
            <form className="reminder-form" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="reminder-datetime">提醒时刻</label>
                    <input
                        ref={datetimeRef}
                        id="reminder-datetime"
                        type="datetime-local"
                        value={datetime}
                        onChange={(e) => {
                            setDatetime(e.target.value)
                            setFormError('')
                        }}
                        onClick={() => {
                            try { datetimeRef.current?.showPicker() } catch {}
                        }}
                        className={formError && !datetime ? 'error' : ''}
                        aria-invalid={!!formError}
                        aria-describedby={formError ? 'reminder-error' : undefined}
                    />
                </div>
                <div>
                    <label htmlFor="reminder-desc">事件描述</label>
                    <input
                        id="reminder-desc"
                        type="text"
                        maxLength={100}
                        value={description}
                        onChange={(e) => {
                            setDescription(e.target.value)
                            setFormError('')
                        }}
                        placeholder="不超过 100 个字符"
                        className={formError && description.trim().length === 0 ? 'error' : ''}
                        aria-invalid={!!formError}
                        aria-describedby={formError ? 'reminder-error' : undefined}
                    />
                </div>
                {formError && (
                    <p className="error-text" id="reminder-error" role="alert">
                        {formError}
                    </p>
                )}
                <button type="submit" className="btn btn-primary">
                    添加提醒
                </button>
            </form>

            {/* Requirements 3.3, 3.5: reminder list */}
            <div className="reminder-list" role="list" aria-label="提醒列表">
                {sortedReminders.length === 0 ? (
                    <p className="empty-state">暂无提醒</p>
                ) : (
                    sortedReminders.map(r => (
                        <div key={r.id} className="reminder-item" role="listitem">
                            <div className="reminder-item-info">
                                <div className="reminder-item-desc" title={r.description}>
                                    {r.description}
                                </div>
                                <div className="reminder-item-time">
                                    {formatDateTime(r.triggerAt)}
                                </div>
                            </div>
                            <button
                                className="reminder-item-delete"
                                onClick={() => handleDelete(r.id)}
                                aria-label={`删除提醒: ${r.description}`}
                            >
                                ✕
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
