import { requireUser } from "@/lib/auth";
import { addComment } from "@/components/comment-actions";

// supabase-js types a many-to-one embed as an object or an array depending
// on the relationship, so accept either shape.
function displayName(profiles: unknown): string {
  const profile = Array.isArray(profiles) ? profiles[0] : profiles;
  if (
    profile &&
    typeof profile === "object" &&
    "display_name" in profile &&
    typeof profile.display_name === "string"
  ) {
    return profile.display_name;
  }
  return "Unknown";
}

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export async function Comments({ eventId }: { eventId: string }) {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("comments")
    .select("id, body, created_at, profiles(display_name)")
    .eq("event_id", eventId)
    .order("created_at");
  if (error) throw new Error(error.message);

  const comments = data ?? [];

  return (
    <section className="card space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-slate-50">
        Comments ({comments.length})
      </h2>

      {comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {comments.map((comment) => (
            <li key={comment.id} className="space-y-1 py-3">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-slate-100">
                  {displayName(comment.profiles)}
                </span>
                <time className="muted" dateTime={comment.created_at}>
                  {timeFormat.format(new Date(comment.created_at))}
                </time>
              </div>
              <p className="body-text whitespace-pre-wrap break-words">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form action={addComment.bind(null, eventId)} className="space-y-3">
        <label className="field">
          <span className="sr-only">Your comment</span>
          <textarea
            name="body"
            required
            maxLength={1000}
            rows={3}
            placeholder="Write a comment"
            className="input min-h-24"
          />
        </label>
        <button type="submit" className="btn w-full sm:w-auto">
          Post comment
        </button>
      </form>
    </section>
  );
}
