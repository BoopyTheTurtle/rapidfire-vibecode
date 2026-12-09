export const CATEGORIES = [
  "Ski trip",
  "Hangout",
  "Karaoke",
  "Dinner",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type EventRow = {
  id: string;
  title: string;
  category: Category;
  starts_at: string;
  location: string;
  description: string;
  host_id: string | null; // null marks a seed event
  created_at: string;
};

export const SEED_HOST_NAME = "Rapidfire";

// Event times are wall-clock times stored as if they were UTC, so every
// viewer sees the time the host typed. Always go through these two helpers.

// Turns the value of an <input type="datetime-local"> into an ISO string.
export function parseEventTime(input: string): string | null {
  const date = new Date(`${input}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// "Sat 12 Dec, 19:00"
export function formatEventTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso));
}
