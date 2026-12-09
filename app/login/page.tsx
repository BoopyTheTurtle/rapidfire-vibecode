import Link from "next/link";
import { logIn } from "@/app/auth/actions";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="page-title">Log in</h1>
      <form action={logIn} className="card mt-6 space-y-4">
        {error && <p className="form-error">{error}</p>}
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" name="email" required autoComplete="email" />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" type="password" name="password" required autoComplete="current-password" />
        </label>
        <button className="btn w-full" type="submit">
          Log in
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        New here?{" "}
        <Link className="link" href="/signup">
          Sign up
        </Link>
      </p>
    </div>
  );
}
