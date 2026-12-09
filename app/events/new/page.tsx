import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/events";
import { createEvent } from "./actions";

export const metadata = { title: "Create event" };

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireUser();
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="page-title">Create event</h1>
      <form action={createEvent} className="card mt-6 space-y-4">
        {error && <p className="form-error">{error}</p>}
        <label className="field">
          <span>Title</span>
          <input className="input" type="text" name="title" required maxLength={120} />
        </label>
        <label className="field">
          <span>Category</span>
          <select className="input" name="category" required defaultValue="">
            <option value="" disabled>
              Choose a category
            </option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Date and time</span>
          <input className="input" type="datetime-local" name="starts_at" required />
        </label>
        <label className="field">
          <span>Location</span>
          <input className="input" type="text" name="location" />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea className="input" name="description" rows={4} />
        </label>
        <div className="flex items-center gap-4">
          <button className="btn" type="submit">
            Create event
          </button>
          <Link className="link" href="/">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
