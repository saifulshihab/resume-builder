const MONTH_VALUE = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * Formats a `YYYY-MM` value (from `<input type="month">`) as "Mar 2021".
 * Browsers without month-input support (e.g. Firefox) fall back to a text
 * field, so anything else is shown exactly as the user typed it.
 */
export function formatDate(value: string): string {
  const trimmed = value.trim();
  const match = MONTH_VALUE.exec(trimmed);
  if (!match) return trimmed;
  const date = new Date(Number(match[1]), Number(match[2]) - 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** Builds a "start – end" label, e.g. "Mar 2021 – Present". */
export function formatDateRange(start: string, end: string, current = false): string {
  const from = formatDate(start);
  const to = current ? "Present" : formatDate(end);
  return [from, to].filter(Boolean).join(" – ");
}

export type DescriptionBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const BULLET = /^\s*[-*•]\s+/;

/**
 * Splits free text into paragraphs and bullet lists. Lines starting with
 * "-", "*" or "•" become list items; consecutive ones are grouped together.
 */
export function parseDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      const last = blocks.at(-1);
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  }
  return blocks;
}

/** Turns "linkedin.com/in/you" into an absolute URL suitable for an href. */
export function toHref(value: string): string {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Strips formatting characters so a phone number works in a `tel:` link. */
export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function newId(): string {
  // randomUUID only exists in secure contexts (https / localhost).
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "Edited just now", "Edited 5 minutes ago", "Edited yesterday", "Edited Mar 3, 2026". */
export function formatEdited(time: number, now: number): string {
  if (!time) return "";
  const ago = Math.max(0, now - time);
  const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (ago < MINUTE) return "Edited just now";
  if (ago < HOUR) return `Edited ${relative.format(-Math.floor(ago / MINUTE), "minute")}`;
  if (ago < DAY) return `Edited ${relative.format(-Math.floor(ago / HOUR), "hour")}`;
  if (ago < 7 * DAY) return `Edited ${relative.format(-Math.floor(ago / DAY), "day")}`;
  const date = new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `Edited ${date}`;
}
