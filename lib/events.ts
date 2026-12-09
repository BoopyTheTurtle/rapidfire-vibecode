// The categories offered in the create form. Choosing "Other" lets the Host
// write their own, so an event's category can be any short text.
export const CATEGORIES = [
  "Ski trip",
  "Hike",
  "Sports",
  "Hangout",
  "Party",
  "Drinks",
  "Dinner",
  "Coffee",
  "Karaoke",
  "Concert",
  "Movie night",
  "Game night",
  "Trip",
  "Workshop",
  "Other",
] as const;

export const CUSTOM_CATEGORY_MAX = 30;

export type EventRow = {
  id: string;
  title: string;
  category: string;
  starts_at: string;
  location: string;
  description: string;
  host_id: string | null;
  image_path: string | null;
  created_at: string;
};

export const SEED_HOST_NAME = "Rapidfire";

// Event pictures live in this public Supabase Storage bucket, one folder per user.
export const EVENT_IMAGE_BUCKET = "event-images";
export const EVENT_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const EVENT_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function eventImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${EVENT_IMAGE_BUCKET}/${imagePath}`;
}

// Event times are wall-clock times stored as if they were UTC, so every
// viewer sees the time the host typed. Always go through these two helpers.

// Turns "2026-12-24T19:05" into an ISO string.
export function parseEventTime(input: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input)) return null;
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
