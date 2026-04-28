// Requirements: 1.5, 2.3

/**
 * Formats elapsed milliseconds as HH:MM:SS.mm (stopwatch format).
 * mm = centiseconds (hundredths of a second, 00–99)
 * Requirements: 1.5
 */
export function formatStopwatch(ms: number): string {
    const totalCs = Math.floor(ms / 10)
    const cs = totalCs % 100
    const totalSeconds = Math.floor(totalCs / 100)
    const seconds = totalSeconds % 60
    const totalMinutes = Math.floor(totalSeconds / 60)
    const minutes = totalMinutes % 60
    const hours = Math.floor(totalMinutes / 60)

    return (
        String(hours).padStart(2, '0') + ':' +
        String(minutes).padStart(2, '0') + ':' +
        String(seconds).padStart(2, '0') + '.' +
        String(cs).padStart(2, '0')
    )
}

/**
 * Formats remaining milliseconds as HH:MM:SS (countdown format).
 * Requirements: 2.3
 */
export function formatCountdown(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000)
    const seconds = totalSeconds % 60
    const totalMinutes = Math.floor(totalSeconds / 60)
    const minutes = totalMinutes % 60
    const hours = Math.floor(totalMinutes / 60)

    return (
        String(hours).padStart(2, '0') + ':' +
        String(minutes).padStart(2, '0') + ':' +
        String(seconds).padStart(2, '0')
    )
}
