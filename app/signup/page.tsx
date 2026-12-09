import Link from "next/link";
import { signUp } from "@/app/auth/actions";

export const metadata = { title: "Sign up" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="page-title">Sign up</h1>
      <form action={signUp} className="card mt-6 space-y-4">
        {error && <p className="form-error">{error}</p>}
        <label className="field">
          <span>Display name</span>
          <input className="input" type="text" name="display_name" required maxLength={40} autoComplete="nickname" />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" name="email" required autoComplete="email" />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" type="password" name="password" required minLength={6} autoComplete="new-password" />
        </label>
        <button className="btn w-full" type="submit">
          Sign up
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="link" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
