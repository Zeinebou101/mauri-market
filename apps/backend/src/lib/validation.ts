// Small helpers to check what the client sends

// "12" or 12 -> 12, anything else -> null
export function toId(value: unknown): number | null {
  const id = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

// A text that must not be empty
export function requiredText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

// An optional text: "" or null clears it. Returns undefined if the value is not a text
export function optionalText(value: unknown): string | null | undefined {
  if (value === null) return null;
  return typeof value === "string" ? value.trim() || null : undefined;
}

// A price above 0 with at most 2 decimals, returned as a string
export function toPrice(value: unknown): string | null {
  const price = typeof value === "number" || typeof value === "string" ? String(value).trim() : "";
  return /^\d{1,8}(\.\d{1,2})?$/.test(price) && Number(price) > 0 ? price : null;
}

// A whole number, 0 or more
export function toStock(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 1000000
    ? value
    : null;
}