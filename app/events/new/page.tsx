import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { CategoryPicker } from "@/components/category-picker";
import { DateTimePicker } from "@/components/date-time-picker";
import { ImagePicker } from "@/components/image-picker";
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
        <CategoryPicker />
        <DateTimePicker />
        <label className="field">
          <span>Location</span>
          <input className="input" type="text" name="location" />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea className="input" name="description" rows={4} />
        </label>
        <ImagePicker />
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
