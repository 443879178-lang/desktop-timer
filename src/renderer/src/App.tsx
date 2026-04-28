// Requirements: 4.1, 4.2, 4.3
import React, { useState } from 'react'
import { ThemeProvider } from './ThemeContext'
import { TitleBar } from './components/TitleBar'

type Tab = 'stopwatch' | 'countdown' | 'reminder' | 'breakreminder'

// Lazy imports to keep initial bundle small
const StopwatchTab = React.lazy(() =>
    import('./tabs/StopwatchTab').then(m => ({ default: m.StopwatchTab }))
)
const CountdownTab = React.lazy(() =>
    import('./tabs/CountdownTab').then(m => ({ default: m.CountdownTab }))
)
const ReminderTab = React.lazy(() =>
    import('./tabs/ReminderTab').then(m => ({ default: m.ReminderTab }))
)
const BreakReminderTab = React.lazy(() =>
    import('./tabs/BreakReminderTab').then(m => ({ default: m.BreakReminderTab }))
)

function AppInner(): React.JSX.Element {
    const [activeTab, setActiveTab] = useState<Tab>('stopwatch')

    return (
        <div className="app">
            <TitleBar />
            <div className="content">
                <React.Suspense fallback={null}>
                    {activeTab === 'stopwatch' && <StopwatchTab />}
                    {activeTab === 'countdown' && <CountdownTab />}
                    {activeTab === 'reminder' && <ReminderTab />}
                    {activeTab === 'breakreminder' && <BreakReminderTab />}
                </React.Suspense>
            </div>
            {/* Requirements 4.1: bottom tab navigation */}
            <nav className="tab-nav" role="tablist">
                <button
                    role="tab"
                    aria-selected={activeTab === 'stopwatch'}
                    className={activeTab === 'stopwatch' ? 'active' : ''}
                    onClick={() => setActiveTab('stopwatch')}
                >
                    秒表
                </button>
                <button
                    role="tab"
                    aria-selected={activeTab === 'countdown'}
                    className={activeTab === 'countdown' ? 'active' : ''}
                    onClick={() => setActiveTab('countdown')}
                >
                    倒计时
                </button>
                <button
                    role="tab"
                    aria-selected={activeTab === 'reminder'}
                    className={activeTab === 'reminder' ? 'active' : ''}
                    onClick={() => setActiveTab('reminder')}
                >
                    事件提醒
                </button>
                <button
                    role="tab"
                    aria-selected={activeTab === 'breakreminder'}
                    className={activeTab === 'breakreminder' ? 'active' : ''}
                    onClick={() => setActiveTab('breakreminder')}
                >
                    摸鱼提醒
                </button>
            </nav>
        </div>
    )
}

function App(): React.JSX.Element {
    return (
        <ThemeProvider>
            <AppInner />
        </ThemeProvider>
    )
}

export default App
