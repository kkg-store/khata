/**
 * Quiet Hours & Islamic Prayer Times Protection (Asia/Karachi)
 * Ensures automated notifications never disturb customers during sleep or prayers.
 */

export interface QuietHoursConfig {
  startHour: number; // e.g. 21 (9:00 PM)
  endHour: number;   // e.g. 9 (9:00 AM)
  skipPrayerWindows: boolean;
  fridayJummaPause: boolean;
  timezone: string;
}

export const DEFAULT_QUIET_HOURS: QuietHoursConfig = {
  startHour: 21,
  endHour: 9,
  skipPrayerWindows: true,
  fridayJummaPause: true,
  timezone: "Asia/Karachi",
};

/**
 * Approximate Pakistan prayer windows (Asia/Karachi wall-clock hours)
 * Fajr: 05:00 - 06:15
 * Dhuhr / Jumma: 12:45 - 14:00
 * Asr: 16:30 - 17:30
 * Maghrib: 18:00 - 19:00
 * Isha: 20:00 - 21:00
 */
export function isPrayerWindow(date: Date): { isPrayer: boolean; prayerName: string | null } {
  // Convert to Karachi local time (UTC+5)
  const karachiTime = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const hours = karachiTime.getUTCHours();
  const minutes = karachiTime.getUTCMinutes();
  const timeDecimal = hours + minutes / 60;

  // Fajr
  if (timeDecimal >= 5.0 && timeDecimal <= 6.25) return { isPrayer: true, prayerName: "Fajr" };
  // Dhuhr / Friday Jumma
  if (timeDecimal >= 12.75 && timeDecimal <= 14.0) return { isPrayer: true, prayerName: "Dhuhr / Jumma" };
  // Asr
  if (timeDecimal >= 16.5 && timeDecimal <= 17.5) return { isPrayer: true, prayerName: "Asr" };
  // Maghrib
  if (timeDecimal >= 18.0 && timeDecimal <= 19.0) return { isPrayer: true, prayerName: "Maghrib" };
  // Isha
  if (timeDecimal >= 20.0 && timeDecimal <= 21.0) return { isPrayer: true, prayerName: "Isha" };

  return { isPrayer: false, prayerName: null };
}

/**
 * Checks if current time falls in quiet night hours
 */
export function isNightQuietHour(date: Date, config: QuietHoursConfig = DEFAULT_QUIET_HOURS): boolean {
  const karachiTime = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const hour = karachiTime.getUTCHours();

  if (config.startHour > config.endHour) {
    // e.g. 21 to 9 (crosses midnight)
    return hour >= config.startHour || hour < config.endHour;
  }
  return hour >= config.startHour && hour < config.endHour;
}

/**
 * Returns whether notifications can be sent right now
 */
export function canSendNotificationNow(
  date: Date = new Date(),
  config: QuietHoursConfig = DEFAULT_QUIET_HOURS
): { allowed: boolean; reason: string | null } {
  if (isNightQuietHour(date, config)) {
    return {
      allowed: false,
      reason: "Quiet night hours (9:00 PM - 9:00 AM PKT)",
    };
  }

  if (config.skipPrayerWindows) {
    const prayer = isPrayerWindow(date);
    if (prayer.isPrayer) {
      return {
        allowed: false,
        reason: `Islamic prayer window (${prayer.prayerName})`,
      };
    }
  }

  return { allowed: true, reason: null };
}
