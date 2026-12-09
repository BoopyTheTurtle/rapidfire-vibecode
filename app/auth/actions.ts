"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function fail(page: "/login" | "/signup", message: string): never {
  redirect(`${page}?error=${encodeURIComponent(message)}`);
}

export async function signUp(formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!displayName) fail("/signup", "Enter a display name.");
  if (!email) fail("/signup", "Enter an email address.");
  if (password.length < 6) {
    fail("/signup", "Choose a password of at least 6 characters.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });

  if (error) fail("/signup", error.message);
  if (!data.session) {
    // Email confirmation is still on in the Supabase project.
    fail("/login", "Account created. Confirm your email, then log in.");
  }
  redirect("/");
}

export async function logIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) fail("/login", "Wrong email or password.");
  redirect("/");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
