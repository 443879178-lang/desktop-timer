// Requirements: 2.7, 3.6, 3.7

export interface ValidationResult {
    valid: boolean
    error?: string
}

/**
 * Validates countdown duration input.
 * Accepts integers in the range 1–1440 (minutes).
 * Requirements: 2.7
 */
export function validateCountdownMinutes(input: number): ValidationResult {
    if (!Number.isInteger(input) || input < 1 || input > 1440) {
        return { valid: false, error: '请输入 1 到 1440 之间的整数分钟数' }
    }
    return { valid: true }
}

/**
 * Validates a reminder before adding it to the list.
 * - description must not be blank and must be ≤ 100 characters
 * - triggerAt must be strictly after now
 * Requirements: 3.6, 3.7
 */
export function validateReminder(
    description: string,
    triggerAt: number,
    now: number
): ValidationResult {
    if (description.trim().length === 0) {
        return { valid: false, error: '请填写事件名称' }
    }
    if (description.length > 100) {
        return { valid: false, error: '事件描述不能超过 100 个字符' }
    }
    if (triggerAt <= now) {
        return { valid: false, error: '提醒时刻必须晚于当前时间' }
    }
    return { valid: true }
}
