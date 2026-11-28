import { err, ok, type Result } from "./result";

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

interface FieldSpec {
  key: "second" | "minute" | "hour" | "dayOfMonth" | "month" | "dayOfWeek";
  label: string;
  unit: string;
  min: number;
  max: number;
  names?: string[];
}

const SPECS: Record<FieldSpec["key"], FieldSpec> = {
  second: { key: "second", label: "Second", unit: "second", min: 0, max: 59 },
  minute: { key: "minute", label: "Minute", unit: "minute", min: 0, max: 59 },
  hour: { key: "hour", label: "Hour", unit: "hour", min: 0, max: 23 },
  dayOfMonth: { key: "dayOfMonth", label: "Day of month", unit: "day", min: 1, max: 31 },
  month: { key: "month", label: "Month", unit: "month", min: 1, max: 12, names: MONTH_NAMES },
  dayOfWeek: { key: "dayOfWeek", label: "Day of week", unit: "day", min: 0, max: 6, names: DAY_NAMES },
};

export interface CronField {
  key: FieldSpec["key"];
  label: string;
  raw: string;
  values: number[];
  wildcard: boolean;
  description: string;
}

export interface CronSchedule {
  expression: string;
  normalized: string;
  hasSeconds: boolean;
  fields: CronField[];
  description: string;
  next(from: Date, count: number): Date[];
}

const MACROS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

function resolveValue(token: string, spec: FieldSpec): number | null {
  const upper = token.toUpperCase();
  if (spec.names) {
    const index = spec.names.indexOf(upper);
    if (index >= 0) return spec.key === "month" ? index + 1 : index;
  }
  if (!/^\d+$/.test(token)) return null;
  const value = Number(token);
  if (spec.key === "dayOfWeek" && value === 7) return 0;
  return value;
}

function parseField(raw: string, spec: FieldSpec): Result<CronField> {
  const values = new Set<number>();
  const parts = raw.split(",");
  if (parts.some((part) => part.trim() === "")) return err(`Empty value in ${spec.label.toLowerCase()} field "${raw}".`);
  for (const part of parts) {
    const slashParts = part.split("/");
    if (slashParts.length > 2) return err(`Invalid step in "${part}".`);
    let rangePart = slashParts[0];
    let step = 1;
    if (slashParts.length === 2) {
      step = Number(slashParts[1]);
      if (!Number.isInteger(step) || step <= 0) return err(`Step in "${part}" must be a positive number.`);
    }
    let start: number;
    let end: number;
    if (rangePart === "*" || rangePart === "?") {
      start = spec.min;
      end = spec.max;
    } else if (rangePart.includes("-")) {
      const [left, right] = rangePart.split("-");
      const startValue = resolveValue(left, spec);
      const endValue = resolveValue(right, spec);
      if (startValue === null || endValue === null) return err(`Invalid range "${rangePart}" in ${spec.label.toLowerCase()}.`);
      if (startValue > endValue) return err(`Range "${rangePart}" is reversed.`);
      start = startValue;
      end = endValue;
    } else {
      const value = resolveValue(rangePart, spec);
      if (value === null) return err(`Invalid value "${rangePart}" in ${spec.label.toLowerCase()}.`);
      start = value;
      end = slashParts.length === 2 ? spec.max : value;
    }
    if (start < spec.min || start > spec.max) {
      return err(`${spec.label} must be between ${spec.min} and ${spec.max}.`);
    }
    for (let value = start; value <= end; value += step) {
      values.add(value === 7 && spec.key === "dayOfWeek" ? 0 : value);
    }
  }
  const sorted = Array.from(values).sort((a, b) => a - b);
  if (sorted.length === 0) return err(`The ${spec.label.toLowerCase()} field has no values.`);
  const wildcard = raw === "*" || raw === "?";
  return ok({
    key: spec.key,
    label: spec.label,
    raw,
    values: sorted,
    wildcard,
    description: describeFieldValues(sorted, spec, wildcard),
  });
}

function formatValue(value: number, spec: FieldSpec): string {
  if (spec.key === "month") return `${MONTH_NAMES[value - 1]} (${value})`;
  if (spec.key === "dayOfWeek") return `${DAY_NAMES[value]} (${value})`;
  return String(value);
}

function compressValues(values: number[]): string {
  const ranges: string[] = [];
  let start = values[0];
  let previous = values[0];
  for (let index = 1; index <= values.length; index += 1) {
    const value = values[index];
    if (value === previous + 1) {
      previous = value;
      continue;
    }
    ranges.push(start === previous ? String(start) : `${start}–${previous}`);
    start = value;
    previous = value;
  }
  return ranges.join(", ");
}

function describeFieldValues(values: number[], spec: FieldSpec, wildcard: boolean): string {
  const full = spec.max - spec.min + 1;
  if (wildcard && values.length === full) return `every ${spec.unit}`;
  if (values.length === full) return `every ${spec.unit}`;
  if (values.length === 1) {
    if (spec.key === "dayOfWeek") return DAY_NAMES[values[0]];
    if (spec.key === "month") return MONTH_NAMES[values[0] - 1];
    return `${spec.unit} ${values[0]}`;
  }
  const step = values.length > 2 ? values[1] - values[0] : 0;
  const isStep =
    step > 0 && values.every((value, index) => index === 0 || value - values[index - 1] === step);
  if (isStep && step > 1) return `every ${step} ${spec.unit}s starting at ${values[0]}`;
  if (spec.key === "dayOfWeek") return values.map((value) => DAY_NAMES[value]).join(", ");
  if (spec.key === "month") return values.map((value) => MONTH_NAMES[value - 1]).join(", ");
  return `${spec.unit}s ${compressValues(values)}`;
}

function describeTime(schedule: {
  hasSeconds: boolean;
  second: CronField;
  minute: CronField;
  hour: CronField;
}): string {
  const { hasSeconds, second, minute, hour } = schedule;
  const secondsFull = !hasSeconds || second.values.length === 60;
  const minutesFull = minute.values.length === 60;
  const hoursFull = hour.values.length === 24;

  if (hoursFull && minutesFull && secondsFull) return "Every second";
  if (hoursFull && minutesFull) {
    return second.values.length === 1 && second.values[0] === 0
      ? "Every minute"
      : `Every minute at second ${compressValues(second.values)}`;
  }
  if (hoursFull && minute.values.length === 1) {
    const suffix = hasSeconds && second.values.length === 1 ? `:${String(second.values[0]).padStart(2, "0")}` : "";
    return `At minute ${minute.values[0]}${suffix} past every hour`;
  }
  if (!hoursFull && minute.values.length === 1) {
    const times = hour.values
      .slice(0, 6)
      .map((value) => {
        const base = `${String(value).padStart(2, "0")}:${String(minute.values[0]).padStart(2, "0")}`;
        return hasSeconds && second.values.length === 1
          ? `${base}:${String(second.values[0]).padStart(2, "0")}`
          : base;
      })
      .join(", ");
    return hour.values.length > 6 ? `At ${times} and more` : `At ${times}`;
  }
  if (hoursFull) {
    const step = minute.values.length > 2 ? minute.values[1] - minute.values[0] : 0;
    if (
      step > 1 &&
      minute.values.every((value, index) => index === 0 || value - minute.values[index - 1] === step)
    ) {
      return `Every ${step} minutes`;
    }
    return `At minutes ${compressValues(minute.values)} past every hour`;
  }
  if (!hoursFull && minute.values.length > 1) {
    return `At minutes ${compressValues(minute.values)} past hours ${compressValues(hour.values)}`;
  }
  return `At ${compressValues(minute.values)} minutes past hours ${compressValues(hour.values)}`;
}

function describeDates(dom: CronField, month: CronField, dow: CronField): string {
  const parts: string[] = [];
  if (!month.wildcard) parts.push(`in ${month.values.map((value) => MONTH_NAMES[value - 1]).join(", ")}`);
  if (!dom.wildcard && dow.wildcard) {
    parts.push(`on day ${compressValues(dom.values)} of the month`);
  } else if (dom.wildcard && !dow.wildcard) {
    parts.push(`on ${dow.values.map((value) => DAY_NAMES[value]).join(", ")}`);
  } else if (!dom.wildcard && !dow.wildcard) {
    parts.push(
      `on day ${compressValues(dom.values)} of the month or on ${dow.values.map((value) => DAY_NAMES[value]).join(", ")}`,
    );
  } else {
    parts.push("every day");
  }
  return parts.join(" ");
}

export function parseCron(expression: string): Result<CronSchedule> {
  const trimmed = expression.trim().replace(/\s+/g, " ");
  if (trimmed === "") return err("Enter a cron expression.");
  const normalized = MACROS[trimmed.toLowerCase()] ?? trimmed;
  const parts = normalized.split(" ");
  if (parts.length !== 5 && parts.length !== 6) {
    return err("Cron expressions need 5 fields (minute hour day month weekday) or 6 with seconds.");
  }
  const hasSeconds = parts.length === 6;
  const offset = hasSeconds ? 1 : 0;
  const second =
    hasSeconds && parts[0] !== "0"
      ? parseField(parts[0], SPECS.second)
      : parseField(hasSeconds ? parts[0] : "0", SPECS.second);
  const minute = parseField(parts[offset], SPECS.minute);
  const hour = parseField(parts[offset + 1], SPECS.hour);
  const dayOfMonth = parseField(parts[offset + 2], SPECS.dayOfMonth);
  const month = parseField(parts[offset + 3], SPECS.month);
  const dayOfWeek = parseField(parts[offset + 4], SPECS.dayOfWeek);
  for (const result of [second, minute, hour, dayOfMonth, month, dayOfWeek]) {
    if (!result.ok) return result;
  }
  const fields = [
    second.ok ? second.value : null,
    minute.ok ? minute.value : null,
    hour.ok ? hour.value : null,
    dayOfMonth.ok ? dayOfMonth.value : null,
    month.ok ? month.value : null,
    dayOfWeek.ok ? dayOfWeek.value : null,
  ].filter((field): field is CronField => field !== null);
  const [secondField, minuteField, hourField, domField, monthField, dowField] = fields;
  const bothRestricted = !domField.wildcard && !dowField.wildcard;

  const matchesDay = (date: Date): boolean => {
    if (!monthField.values.includes(date.getMonth() + 1)) return false;
    const domMatch = domField.values.includes(date.getDate());
    const dowMatch = dowField.values.includes(date.getDay());
    if (bothRestricted) return domMatch || dowMatch;
    if (!domField.wildcard) return domMatch;
    if (!dowField.wildcard) return dowMatch;
    return true;
  };

  const schedule: CronSchedule = {
    expression: trimmed,
    normalized,
    hasSeconds,
    fields,
    description: `${describeTime({
      hasSeconds,
      second: secondField,
      minute: minuteField,
      hour: hourField,
    })}, ${describeDates(domField, monthField, dowField)}.`,
    next(from: Date, count: number): Date[] {
      const results: Date[] = [];
      if (count <= 0) return results;
      const cursor = new Date(from.getTime());
      cursor.setMilliseconds(0);
      if (hasSeconds) {
        cursor.setTime(cursor.getTime() + 1000);
      } else {
        cursor.setSeconds(0, 0);
        cursor.setTime(cursor.getTime() + 60000);
      }
      const dayStart = new Date(cursor.getTime());
      dayStart.setHours(0, 0, 0, 0);
      const hours = hourField.values;
      const minutes = minuteField.values;
      const seconds = secondField.values;
      for (let dayOffset = 0; dayOffset < 366 * 9 && results.length < count; dayOffset += 1) {
        const day = new Date(dayStart.getTime());
        day.setDate(day.getDate() + dayOffset);
        if (!matchesDay(day)) continue;
        for (const hour of hours) {
          for (const minute of minutes) {
            for (const second of seconds) {
              const candidate = new Date(day.getTime());
              candidate.setHours(hour, minute, second, 0);
              if (candidate.getTime() >= cursor.getTime()) {
                results.push(candidate);
                if (results.length >= count) return results;
              }
            }
          }
        }
      }
      return results;
    },
  };
  return ok(schedule);
}

export const CRON_EXAMPLES: Array<{ expression: string; label: string }> = [
  { expression: "*/5 * * * *", label: "Every 5 minutes" },
  { expression: "0 9 * * 1-5", label: "Weekdays at 09:00" },
  { expression: "30 2 1 * *", label: "First of the month at 02:30" },
  { expression: "0 0 * * 0", label: "Sundays at midnight" },
  { expression: "0 */2 * * *", label: "Every 2 hours" },
  { expression: "15 8 * * MON-FRI", label: "Named weekdays" },
];
