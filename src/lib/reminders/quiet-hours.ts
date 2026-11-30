/**
 * Quiet Hours & Islamic Prayer Times Protection (Asia/Karachi UTC+5)
 * Contract: CONTRACT-005-EVENTS-JOBS Section 3.2
 * Ensures automated notifications never disturb customers during sleep, prayers, or Jumma.
 */

export interface QuietHoursConfig {
  startHour: number; // e.g. 21 (9:00 PM)
  endHour: number; // e.g. 9 (9:00 AM)
  skipPrayerWindows: boolean;
  fridayJummaPause: boolean;
  ramadanAfterIftar?: boolean;
  timezone: string;
}

export const DEFAULT_QUIET_HOURS: QuietHoursConfig = {
  startHour: 21,
  endHour: 9,
  skipPrayerWindows: true,
  fridayJummaPause: true,
  ramadanAfterIftar: false,
  timezone: "Asia/Karachi",
};

/**
 * Returns date components in Asia/Karachi (UTC+5)
 */
export function getKarachiTime(date: Date = new Date()): {
  year: number;
  month: number;
  date: number;
  day: number; // 0 = Sun, 5 = Fri
  hours: number;
  minutes: number;
  timeDecimal: number;
} {
  const karachiTime = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const hours = karachiTime.getUTCHours();
  const minutes = karachiTime.getUTCMinutes();
  return {
    year: karachiTime.getUTCFullYear(),
    month: karachiTime.getUTCMonth(),
    date: karachiTime.getUTCDate(),
    day: karachiTime.getUTCDay(),
    hours,
    minutes,
    timeDecimal: hours + minutes / 60,
  };
}

/**
 * Friday Jumma Pause: Fridays from 12:30 to 14:30 PKT
 */
export function isFridayJummaPause(date: Date): boolean {
  const { day, timeDecimal } = getKarachiTime(date);
  return day === 5 && timeDecimal >= 12.5 && timeDecimal <= 14.5;
}

/**
 * Approximate Pakistan prayer windows (Asia/Karachi wall-clock hours)
 * Fajr: 05:00 - 06:30 (5.0 - 6.5)
 * Dhuhr: 12:30 - 13:45 (12.5 - 13.75)
 * Asr: 16:00 - 17:15 (16.0 - 17.25)
 * Maghrib: 18:00 - 19:15 (18.0 - 19.25)
 * Isha: 19:45 - 21:00 (19.75 - 21.0)
 */
export function isPrayerWindow(date: Date): { isPrayer: boolean; prayerName: string | null } {
  const { timeDecimal } = getKarachiTime(date);

  // Fajr: 05:00 - 06:30
  if (timeDecimal >= 5.0 && timeDecimal <= 6.5) return { isPrayer: true, prayerName: "Fajr" };
  // Dhuhr: 12:30 - 13.75
  if (timeDecimal >= 12.5 && timeDecimal <= 13.75) return { isPrayer: true, prayerName: "Dhuhr" };
  // Asr: 16:00 - 17:15
  if (timeDecimal >= 16.0 && timeDecimal <= 17.25) return { isPrayer: true, prayerName: "Asr" };
  // Maghrib: 18:00 - 19:15
  if (timeDecimal >= 18.0 && timeDecimal <= 19.25) return { isPrayer: true, prayerName: "Maghrib" };
  // Isha: 19:45 - 21:00
  if (timeDecimal >= 19.75 && timeDecimal <= 21.0) return { isPrayer: true, prayerName: "Isha" };

  return { isPrayer: false, prayerName: null };
}

/**
 * Checks if current time falls in quiet night hours (21:00 to 09:00 PKT)
 */
export function isNightQuietHour(date: Date, config: QuietHoursConfig = DEFAULT_QUIET_HOURS): boolean {
  const { hours, timeDecimal } = getKarachiTime(date);

  if (config.startHour > config.endHour) {
    // Crosses midnight, e.g. 21 to 9
    return hours >= config.startHour || hours < config.endHour;
  }
  return hours >= config.startHour && hours < config.endHour;
}

/**
 * Returns whether notifications can be sent right now according to all quiet hours and prayer rules
 */
export function canSendNotificationNow(
  date: Date = new Date(),
  config: QuietHoursConfig = DEFAULT_QUIET_HOURS
): { allowed: boolean; reason: string | null } {
  // 1. Night quiet hours check (21:00 to 09:00 PKT)
  if (isNightQuietHour(date, config)) {
    return {
      allowed: false,
      reason: `QUIET_HOURS: Night time window (${config.startHour}:00 - ${config.endHour}:00 PKT)`,
    };
  }

  // 2. Friday Jumma Pause check
  if (config.fridayJummaPause && isFridayJummaPause(date)) {
    return {
      allowed: false,
      reason: "FRIDAY_JUMMA_PAUSE: Friday congregational prayer window (12:30 - 14:30 PKT)",
    };
  }

  // 3. Five Daily Prayer Windows
  if (config.skipPrayerWindows) {
    const prayer = isPrayerWindow(date);
    if (prayer.isPrayer) {
      return {
        allowed: false,
        reason: `ISLAMIC_PRAYER_WINDOW: Paused during ${prayer.prayerName} prayer in Pakistan`,
      };
    }
  }

  return { allowed: true, reason: null };
}
