export type UuidVersion = "v4" | "v7";

export interface UuidOptions {
  version?: UuidVersion;
  count?: number;
  uppercase?: boolean;
  hyphens?: boolean;
  braces?: boolean;
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function formatUuid(bytes: Uint8Array, options: UuidOptions = {}): string {
  const raw = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const hyphenated = `${raw.slice(0, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}-${raw.slice(16, 20)}-${raw.slice(20)}`;
  let result = options.hyphens === false ? raw : hyphenated;
  if (options.uppercase) result = result.toUpperCase();
  if (options.braces) result = `{${result}}`;
  return result;
}

export function uuidV4(options: UuidOptions = {}): string {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUuid(bytes, options);
}

export function uuidV7(timestamp: number = Date.now(), options: UuidOptions = {}): string {
  const bytes = randomBytes(16);
  let time = Math.floor(timestamp);
  for (let index = 5; index >= 0; index -= 1) {
    bytes[index] = time & 0xff;
    time = Math.floor(time / 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUuid(bytes, options);
}

export function generateUuids(options: UuidOptions = {}): string[] {
  const { version = "v4", count = 5 } = options;
  const safeCount = Math.min(Math.max(Math.floor(count) || 1, 1), 500);
  return Array.from({ length: safeCount }, () =>
    version === "v7" ? uuidV7(Date.now(), options) : uuidV4(options),
  );
}
