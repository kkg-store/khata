import { formatInTimeZone, toZonedTime, fromZonedTime } from "date-fns-tz";
import { addDays, startOfDay, endOfDay } from "date-fns";

export const DEFAULT_TZ = "Asia/Karachi";

export function formatKarachiDateTime(
  date: Date | string,
  pattern = "dd MMM yyyy, hh:mm a",
  tz = DEFAULT_TZ
): string {
  return formatInTimeZone(new Date(date), tz, pattern);
}

export function formatKarachiDate(
  date: Date | string,
  pattern = "dd MMM yyyy",
  tz = DEFAULT_TZ
): string {
  return formatInTimeZone(new Date(date), tz, pattern);
}

export function getKarachiTodayRangeUtc(tz = DEFAULT_TZ): { startUtc: Date; endUtc: Date } {
  const nowZoned = toZonedTime(new Date(), tz);
  return {
    startUtc: fromZonedTime(startOfDay(nowZoned), tz),
    endUtc: fromZonedTime(endOfDay(nowZoned), tz),
  };
}

export function getKarachiDateKey(date: Date = new Date(), tz = DEFAULT_TZ): string {
  return formatInTimeZone(date, tz, "yyyy-MM-dd");
}

export function addKarachiDays(date: Date, days: number, tz = DEFAULT_TZ): Date {
  const zoned = toZonedTime(date, tz);
  return fromZonedTime(addDays(zoned, days), tz);
}
