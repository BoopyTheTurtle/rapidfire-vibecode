"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  CATEGORIES,
  CUSTOM_CATEGORY_MAX,
  EVENT_IMAGE_BUCKET,
  EVENT_IMAGE_MAX_BYTES,
  EVENT_IMAGE_TYPES,
  parseEventTime,
} from "@/lib/events";

function fail(message: string): never {
  redirect(`/events/new?error=${encodeURIComponent(message)}`);
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const choice = String(formData.get("category") ?? "");
  const custom = String(formData.get("category_custom") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  const hour = String(formData.get("hour") ?? "");
  const minute = String(formData.get("minute") ?? "");
  const location = String(formData.get("location") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const image = formData.get("image");

  if (!title) fail("Enter a title.");
  if (title.length > 120) fail("Keep the title to 120 characters.");

  if (!(CATEGORIES as readonly string[]).includes(choice)) {
    fail("Choose a category.");
  }
  if (custom.length > CUSTOM_CATEGORY_MAX) {
    fail(`Keep your own category to ${CUSTOM_CATEGORY_MAX} characters.`);
  }
  // "Other" with text written in becomes that text.
  const category = choice === "Other" && custom ? custom : choice;

  const startsAt = parseEventTime(`${date}T${hour}:${minute}`);
  if (!startsAt) fail("Choose a date and time.");
  if (Number(minute) % 5 !== 0) fail("Choose minutes in steps of five.");
  // Wall-clock times are stored as UTC, so compare against wall-clock "now".
  const nowWallClock = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60_000,
  );
  if (new Date(startsAt) < nowWallClock) fail("Choose a time in the future.");

  // Upload the picture first, into the user's own folder.
  let imagePath: string | null = null;
  if (image instanceof File && image.size > 0) {
    const extension = EVENT_IMAGE_TYPES[image.type];
    if (!extension) fail("Choose a JPEG, PNG, WebP, or GIF picture.");
    if (image.size > EVENT_IMAGE_MAX_BYTES) {
      fail("That picture is too large. Choose one under 4 MB.");
    }
    imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(EVENT_IMAGE_BUCKET)
      .upload(imagePath, image, { contentType: image.type });
    if (uploadError) {
      fail(`Could not upload the picture (${uploadError.message}). Try again without it.`);
    }
  }

  const { data, error } = await supabase
    .from("events")
    .insert({
      title,
      category,
      starts_at: startsAt,
      location,
      description,
      host_id: user.id,
      ...(imagePath ? { image_path: imagePath } : {}),
    })
    .select("id")
    .single();

  if (error || !data) {
    if (imagePath) {
      await supabase.storage.from(EVENT_IMAGE_BUCKET).remove([imagePath]);
    }
    fail(`Could not create the event (${error?.message ?? "no row returned"}). Try again.`);
  }

  // The Host counts as going; if this fails the event still stands.
  await supabase.from("rsvps").insert({ event_id: data.id, user_id: user.id });

  revalidatePath("/");
  redirect(`/events/${data.id}`);
}
