import type { UserRateLimit } from '../types';

const DEFAULT_REPORT_MAX = 5;
const DEFAULT_SUGGESTION_MAX = 10;

/**
 * Gets or initializes rate limit status for a user and action type
 */
export function checkRateLimit(
  userId: string,
  actionType: 'report' | 'edit_suggestion',
  userLimits: UserRateLimit[]
): {
  allowed: boolean;
  remaining: number;
  max: number;
  message?: string;
  limitRecord: UserRateLimit;
} {
  const maxAllowed = actionType === 'report' ? DEFAULT_REPORT_MAX : DEFAULT_SUGGESTION_MAX;
  const todayStr = new Date().toISOString().split('T')[0];

  let record = userLimits.find(
    (l) => l.user_id === userId && l.action_type === actionType
  );

  if (!record || record.window_start !== todayStr) {
    // Reset or new day record
    record = {
      id: `limit_${userId}_${actionType}_${todayStr}`,
      user_id: userId,
      action_type: actionType,
      count: 0,
      max_allowed: record?.max_allowed || maxAllowed,
      window_start: todayStr,
    };
  }

  const effectiveMax = record.max_allowed || maxAllowed;
  const remaining = Math.max(0, effectiveMax - record.count);
  const allowed = record.count < effectiveMax;

  return {
    allowed,
    remaining,
    max: effectiveMax,
    message: allowed
      ? undefined
      : "You've reached your daily limit. Try again tomorrow.",
    limitRecord: record,
  };
}

/**
 * Increments rate limit count for action
 */
export function incrementRateLimit(
  userId: string,
  actionType: 'report' | 'edit_suggestion',
  userLimits: UserRateLimit[]
): UserRateLimit[] {
  const todayStr = new Date().toISOString().split('T')[0];
  const maxAllowed = actionType === 'report' ? DEFAULT_REPORT_MAX : DEFAULT_SUGGESTION_MAX;

  let existingIndex = userLimits.findIndex(
    (l) => l.user_id === userId && l.action_type === actionType
  );

  const updatedLimits = [...userLimits];

  if (existingIndex >= 0) {
    const existing = updatedLimits[existingIndex];
    if (existing.window_start !== todayStr) {
      updatedLimits[existingIndex] = {
        ...existing,
        count: 1,
        window_start: todayStr,
      };
    } else {
      updatedLimits[existingIndex] = {
        ...existing,
        count: existing.count + 1,
      };
    }
  } else {
    updatedLimits.push({
      id: `limit_${userId}_${actionType}_${todayStr}`,
      user_id: userId,
      action_type: actionType,
      count: 1,
      max_allowed: maxAllowed,
      window_start: todayStr,
    });
  }

  return updatedLimits;
}
