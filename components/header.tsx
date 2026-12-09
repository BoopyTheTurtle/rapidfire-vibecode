import Link from "next/link";
import { logOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const displayName = user?.user_metadata?.display_name as string | undefined;

  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-indigo-400">
          Rapidfire Events
        </Link>
        {user && (
          <form action={logOut} className="flex items-center gap-3">
            <span className="truncate text-sm text-slate-400">{displayName ?? user.email}</span>
            <button className="btn-secondary" type="submit">
              Log out
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
