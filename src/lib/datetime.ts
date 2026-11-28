import { err, ok, type Result } from "./result";

export type TimestampUnit = "seconds" | "milliseconds" | "text";

export interface ParsedTimestamp {
  date: Date;
  unit: TimestampUnit;
}

export function parseTimestamp(input: string): Result<ParsedTimestamp> {
  const trimmed = input.trim();
  if (trimmed === "") return err("Enter a timestamp or date.");
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const numeric = Number(trimmed);
    const unit: TimestampUnit = Math.abs(numeric) < 1e11 ? "seconds" : "milliseconds";
    const date = new Date(unit === "seconds" ? numeric * 1000 : numeric);
    if (Number.isNaN(date.getTime())) return err("That timestamp is outside the supported range.");
    return ok({ date, unit });
  }
  const normalized = trimmed.replace(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/,
    "$1T$2",
  );
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return err("Could not parse that date. Try ISO 8601, e.g. 2025-03-14T09:30:00Z.");
  }
  return ok({ date, unit: "text" });
}

const pad = (value: number): string => String(value).padStart(2, "0");

export function formatInZone(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string): string => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:${get("second")}`;
}

export function timeZoneOffset(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  }).formatToParts(date);
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  return name.replace("GMT", "UTC");
}

export function relativeTime(date: Date, now: Date = new Date()): string {
  const deltaSeconds = (date.getTime() - now.getTime()) / 1000;
  const absolute = Math.abs(deltaSeconds);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (absolute < 60) return formatter.format(Math.round(deltaSeconds), "second");
  if (absolute < 3600) return formatter.format(Math.round(deltaSeconds / 60), "minute");
  if (absolute < 86400) return formatter.format(Math.round(deltaSeconds / 3600), "hour");
  if (absolute < 2592000) return formatter.format(Math.round(deltaSeconds / 86400), "day");
  if (absolute < 31536000) return formatter.format(Math.round(deltaSeconds / 2592000), "month");
  return formatter.format(Math.round(deltaSeconds / 31536000), "year");
}

export function weekdayName(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en", { timeZone, weekday: "long" }).format(date);
}

export interface DateRow {
  label: string;
  value: string;
  hint?: string;
}

export function timestampRows(date: Date): DateRow[] {
  return [
    { label: "ISO 8601", value: date.toISOString(), hint: "UTC" },
    { label: "Unix seconds", value: String(Math.floor(date.getTime() / 1000)) },
    { label: "Unix millis", value: String(date.getTime()) },
    { label: "UTC", value: `${formatInZone(date, "UTC")} ${timeZoneOffset(date, "UTC")}` },
    { label: "Local", value: `${formatInZone(date)} ${timeZoneOffset(date)}` },
    { label: "RFC 1123", value: date.toUTCString() },
    { label: "Weekday", value: weekdayName(date) },
    { label: "Relative", value: relativeTime(date) },
  ];
}

export function getTimeZones(): string[] {
  const supported = (
    Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
  ).supportedValuesOf;
  if (typeof supported === "function") {
    try {
      const zones = supported("timeZone");
      if (Array.isArray(zones) && zones.length > 0) return zones;
    } catch {
      /* fall through */
    }
  }
  return [
    "UTC",
    "Europe/Zurich",
    "Europe/London",
    "Europe/Berlin",
    "Europe/Paris",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Sao_Paulo",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Asia/Kolkata",
    "Asia/Dubai",
    "Australia/Sydney",
    "Pacific/Auckland",
  ];
}

export function dateTimeRows(date: Date, timeZone: string): DateRow[] {
  const zone = timeZone === "local" ? undefined : timeZone;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string): string => parts.find((part) => part.type === type)?.value ?? "";
  const rows: DateRow[] = [
    { label: "ISO 8601", value: date.toISOString(), hint: "UTC" },
    { label: "In zone", value: `${formatInZone(date, zone)} ${timeZoneOffset(date, zone)}`, hint: zone ?? "Local time" },
    { label: "Local", value: `${formatInZone(date)} ${timeZoneOffset(date)}` },
    { label: "UTC", value: `${formatInZone(date, "UTC")} ${timeZoneOffset(date, "UTC")}` },
    { label: "RFC 1123", value: date.toUTCString() },
    { label: "Unix seconds", value: String(Math.floor(date.getTime() / 1000)) },
    { label: "Unix millis", value: String(date.getTime()) },
    { label: "Weekday", value: weekdayName(date, zone) },
    { label: "Relative", value: relativeTime(date) },
  ];
  return rows;
}

export function dateParts(date: Date, timeZone: string): DateRow[] {
  const zone = timeZone === "local" ? undefined : timeZone;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string): string => parts.find((part) => part.type === type)?.value ?? "";
  return [
    { label: "Year", value: get("year") },
    { label: "Month", value: pad(Number(get("month"))) },
    { label: "Day", value: pad(Number(get("day"))) },
    { label: "Hour", value: get("hour") },
    { label: "Minute", value: get("minute") },
    { label: "Second", value: get("second") },
    { label: "UTC offset", value: timeZoneOffset(date, zone) },
    { label: "Day of year", value: dayOfYear(date, zone) },
  ];
}

function dayOfYear(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type: string): number => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const start = Date.UTC(get("year"), 0, 1);
  const current = Date.UTC(get("year"), get("month") - 1, get("day"));
  return String(Math.round((current - start) / 86400000) + 1);
}

export function isoForInput(date: Date): string {
  return date.toISOString().slice(0, 19) + "Z";
}
