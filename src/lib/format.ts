import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import { parseISO } from "date-fns";

const TZ = "Australia/Sydney";

export function sydneyNow(): Date {
  return toZonedTime(new Date(), TZ);
}

export function formatDayHeading(date = new Date()): string {
  return formatInTimeZone(date, TZ, "EEEE, d MMMM");
}

export function formatClock(date = new Date()): string {
  return formatInTimeZone(date, TZ, "h:mm a");
}

export function formatEventTime(iso: string, allDay: boolean): string {
  if (allDay) return "All day";
  return formatInTimeZone(parseISO(iso), TZ, "h:mm a");
}

export function formatEventRange(
  start: string,
  end: string,
  allDay: boolean,
): string {
  if (allDay) return "All day";
  return `${formatEventTime(start, false)} – ${formatEventTime(end, false)}`;
}

export function dayLabel(iso: string): string {
  const key = eventDayKey(iso);
  const todayKey = formatInTimeZone(new Date(), TZ, "yyyy-MM-dd");
  // Compare calendar days in Sydney, not the machine's local zone.
  const tomorrowKey = formatInTimeZone(
    new Date(Date.now() + 24 * 60 * 60 * 1000),
    TZ,
    "yyyy-MM-dd",
  );
  if (key === todayKey) return "Today";
  if (key === tomorrowKey) return "Tomorrow";
  return formatInTimeZone(parseISO(iso), TZ, "EEE d MMM");
}

export function eventDayKey(iso: string): string {
  return formatInTimeZone(parseISO(iso), TZ, "yyyy-MM-dd");
}

export function sydneyTodayKey(): string {
  return formatInTimeZone(new Date(), TZ, "yyyy-MM-dd");
}

export function formatMarkDate(value: string | null): string | null {
  if (!value) return null;
  // DB may return ISO midnight UTC for a date column — show the calendar day.
  const day = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return formatInTimeZone(`${day}T12:00:00+11:00`, TZ, "d MMM yyyy");
  }
  return formatInTimeZone(parseISO(value), TZ, "d MMM yyyy");
}

export function shortTitle(title: string): string {
  return title
    .replace(/^11[A-Z0-9]+:\s*/i, "")
    .replace(/\s+Yr11$/i, "")
    .trim();
}
