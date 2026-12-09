"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export async function toggleRsvp(eventId: string) {
  const { supabase, user } = await requireUser();

  const { data: existing } = await supabase
    .from("rsvps")
    .select("user_id")
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("rsvps")
      .delete()
      .eq("event_id", eventId)
      .eq("user_id", user.id);
  } else {
    const { error } = await supabase
      .from("rsvps")
      .insert({ event_id: eventId, user_id: user.id });
    // 23505 = duplicate key: the RSVP already exists, which is fine.
    if (error && error.code !== "23505") throw new Error(error.message);
  }

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/");
}

export async function deleteEvent(eventId: string) {
  const { supabase } = await requireUser();
  // Row-level security limits the delete to the Host.
  const { error } = await supabase.from("events").delete().eq("id", eventId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect("/");
}
