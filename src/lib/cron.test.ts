import { describe, expect, it } from "vitest";
import { parseCron } from "./cron";

describe("cron parsing", () => {
  it("explains a step expression", () => {
    const result = parseCron("*/15 * * * *");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.description).toBe("Every 15 minutes, every day.");
      expect(result.value.hasSeconds).toBe(false);
      expect(result.value.fields).toHaveLength(6);
    }
  });

  it("explains weekdays at a fixed time", () => {
    const result = parseCron("0 9 * * 1-5");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.description).toContain("At 09:00");
      expect(result.value.description).toContain("MON, TUE, WED, THU, FRI");
    }
  });

  it("understands names and macros", () => {
    const named = parseCron("0 8 * JAN-MAR MON");
    expect(named.ok).toBe(true);
    if (named.ok) {
      expect(named.value.description).toContain("JAN, FEB, MAR");
      expect(named.value.description).toContain("MON");
    }
    const macro = parseCron("@daily");
    expect(macro.ok && macro.value.normalized).toBe("0 0 * * *");
  });

  it("supports a seconds field", () => {
    const result = parseCron("30 * * * * *");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.hasSeconds).toBe(true);
      expect(result.value.description).toContain("second 30");
    }
  });

  it("rejects malformed expressions", () => {
    expect(parseCron("* * * *").ok).toBe(false);
    expect(parseCron("60 * * * *").ok).toBe(false);
    expect(parseCron("*/0 * * * *").ok).toBe(false);
    expect(parseCron("5-1 * * * *").ok).toBe(false);
    expect(parseCron("").ok).toBe(false);
  });
});

describe("cron next runs", () => {
  it("finds the next quarter hours", () => {
    const result = parseCron("*/15 * * * *");
    if (!result.ok) throw new Error("expected a valid expression");
    const from = new Date(2026, 0, 5, 10, 7, 30);
    const next = result.value.next(from, 4);
    expect(next.map((date) => date.getMinutes())).toEqual([15, 30, 45, 0]);
    expect(next[0].getTime()).toBeGreaterThan(from.getTime());
  });

  it("finds weekdays at 09:00", () => {
    const result = parseCron("0 9 * * 1-5");
    if (!result.ok) throw new Error("expected a valid expression");
    const from = new Date(2026, 0, 2, 10, 0, 0); // Friday
    const next = result.value.next(from, 3);
    expect(next).toHaveLength(3);
    for (const date of next) {
      expect(date.getHours()).toBe(9);
      expect(date.getMinutes()).toBe(0);
      expect([1, 2, 3, 4, 5]).toContain(date.getDay());
    }
  });

  it("handles leap day schedules", () => {
    const result = parseCron("0 0 29 2 *");
    if (!result.ok) throw new Error("expected a valid expression");
    const next = result.value.next(new Date(2026, 0, 1), 1);
    expect(next).toHaveLength(1);
    expect(next[0].getFullYear()).toBe(2028);
    expect(next[0].getMonth()).toBe(1);
    expect(next[0].getDate()).toBe(29);
  });

  it("matches either day field when both are restricted", () => {
    const result = parseCron("0 0 1 * 0");
    if (!result.ok) throw new Error("expected a valid expression");
    const runs = result.value.next(new Date(2026, 0, 1), 6);
    expect(runs.length).toBe(6);
    for (const date of runs) {
      expect(date.getDate() === 1 || date.getDay() === 0).toBe(true);
    }
  });
});
