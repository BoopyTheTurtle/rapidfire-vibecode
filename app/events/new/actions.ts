"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, parseEventTime } from "@/lib/events";

function fail(message: string): never {
  redirect(`/events/new?error=${encodeURIComponent(message)}`);
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const startsAtInput = String(formData.get("starts_at") ?? "");
  const location = String(formData.get("location") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!title) fail("Enter a title.");
  if (title.length > 120) fail("Keep the title to 120 characters.");
  if (!(CATEGORIES as readonly string[]).includes(category)) {
    fail("Choose a category.");
  }

  const startsAt = parseEventTime(startsAtInput);
  if (!startsAt) fail("Choose a date and time.");
  // Wall-clock times are stored as UTC, so compare against wall-clock "now".
  const nowWallClock = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60_000,
  );
  if (new Date(startsAt) < nowWallClock) fail("Choose a time in the future.");

  const { data, error } = await supabase
    .from("events")
    .insert({
      title,
      category,
      starts_at: startsAt,
      location,
      description,
      host_id: user.id,
    })
    .select("id")
    .single();

  if (error || !data) fail("Could not create the event. Try again.");

  // The Host counts as going; if this fails the event still stands.
  await supabase.from("rsvps").insert({ event_id: data.id, user_id: user.id });

  revalidatePath("/");
  redirect(`/events/${data.id}`);
}
