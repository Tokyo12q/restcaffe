import type { PlaceHours } from '../types';

export interface OpenStatusResult {
  isOpen: boolean;
  statusText: string;
  nextChangeText: string;
  currentTimeInZone: string;
}

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/**
 * Gets current weekday name and time (HH:mm) in a specific IANA timezone
 */
export function getCurrentTimeInTimezone(timezoneStr: string = 'Asia/Baghdad'): {
  dayName: string;
  timeMinutes: number; // minutes from 00:00
  formattedTime: string;
  dayIndex: number;
} {
  const now = new Date();
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezoneStr,
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(now);
    let dayName = '';
    let hour = 0;
    let minute = 0;

    for (const part of parts) {
      if (part.type === 'weekday') dayName = part.value;
      if (part.type === 'hour') hour = parseInt(part.value, 10);
      if (part.type === 'minute') minute = parseInt(part.value, 10);
    }

    // Handle 24h format weirdness if hour is 24
    if (hour === 24) hour = 0;

    const timeMinutes = hour * 60 + minute;
    const formattedTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    const dayIndex = DAYS_OF_WEEK.indexOf(dayName as any);

    return { dayName, timeMinutes, formattedTime, dayIndex: dayIndex >= 0 ? dayIndex : 0 };
  } catch (err) {
    // Fallback if timezone string is invalid
    const hour = now.getHours();
    const minute = now.getMinutes();
    const dayName = DAYS_OF_WEEK[now.getDay()];
    return {
      dayName,
      timeMinutes: hour * 60 + minute,
      formattedTime: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
      dayIndex: now.getDay(),
    };
  }
}

/**
 * Parses "HH:mm" string into minutes from start of day (0-1439)
 */
export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Formats "HH:mm" 24h into 12h format e.g. "09:00" -> "9:00 AM", "23:00" -> "11:00 PM"
 */
export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

/**
 * Determines if a place is open right now, taking into account timezone and midnight shifts
 */
export function getPlaceOpenStatus(
  hours: PlaceHours[] = [],
  timezoneStr: string = 'Asia/Baghdad'
): OpenStatusResult {
  if (!hours || hours.length === 0) {
    return {
      isOpen: false,
      statusText: 'Closed',
      nextChangeText: 'Hours unavailable',
      currentTimeInZone: '',
    };
  }

  const { dayName, timeMinutes, formattedTime, dayIndex } = getCurrentTimeInTimezone(timezoneStr);

  const todayHours = hours.find((h) => h.day === dayName);

  // Check yesterday's shift in case yesterday extended past midnight into today
  const yesterdayIndex = (dayIndex + 6) % 7;
  const yesterdayName = DAYS_OF_WEEK[yesterdayIndex];
  const yesterdayHours = hours.find((h) => h.day === yesterdayName);

  // 1. Check if we are in yesterday's post-midnight overflow
  if (yesterdayHours && !yesterdayHours.is_closed) {
    const yOpenMin = timeStringToMinutes(yesterdayHours.open_time);
    const yCloseMin = timeStringToMinutes(yesterdayHours.close_time);

    // Overnight shift: close_time <= open_time (e.g. open 18:00, close 02:00)
    if (yCloseMin <= yOpenMin) {
      if (timeMinutes < yCloseMin) {
        return {
          isOpen: true,
          statusText: 'Open Now',
          nextChangeText: `Closes at ${formatTime12h(yesterdayHours.close_time)}`,
          currentTimeInZone: formattedTime,
        };
      }
    }
  }

  // 2. Check today's schedule
  if (!todayHours || todayHours.is_closed) {
    return {
      isOpen: false,
      statusText: 'Closed Today',
      nextChangeText: 'Closed',
      currentTimeInZone: formattedTime,
    };
  }

  const openMin = timeStringToMinutes(todayHours.open_time);
  const closeMin = timeStringToMinutes(todayHours.close_time);

  let isCurrentlyOpen = false;

  if (closeMin > openMin) {
    // Normal single-day shift e.g. 09:00 to 23:00
    isCurrentlyOpen = timeMinutes >= openMin && timeMinutes < closeMin;
  } else {
    // Overnight shift starting today e.g. 18:00 to 02:00 next morning
    isCurrentlyOpen = timeMinutes >= openMin || timeMinutes < closeMin;
  }

  if (isCurrentlyOpen) {
    return {
      isOpen: true,
      statusText: 'Open Now',
      nextChangeText: `Closes at ${formatTime12h(todayHours.close_time)}`,
      currentTimeInZone: formattedTime,
    };
  } else if (timeMinutes < openMin) {
    return {
      isOpen: false,
      statusText: 'Closed Now',
      nextChangeText: `Opens today at ${formatTime12h(todayHours.open_time)}`,
      currentTimeInZone: formattedTime,
    };
  } else {
    return {
      isOpen: false,
      statusText: 'Closed Now',
      nextChangeText: `Closed for the day`,
      currentTimeInZone: formattedTime,
    };
  }
}
