"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

export async function addComment(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();

  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;

  const { error } = await supabase
    .from("comments")
    .insert({ event_id: eventId, user_id: user.id, body });
  if (error) throw new Error(error.message);

  revalidatePath("/events/" + eventId);
}
