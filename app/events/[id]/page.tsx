import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { formatEventTime, SEED_HOST_NAME, type Category } from "@/lib/events";
import { CategoryBadge } from "@/components/category-badge";
import { Comments } from "@/components/comments";
import { RsvpButton } from "@/components/rsvp-button";
import { DeleteEventButton } from "@/components/delete-event-button";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Named = { display_name: string } | { display_name: string }[] | null;
const nameOf = (p: Named) => (Array.isArray(p) ? p[0]?.display_name : p?.display_name);

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  if (!UUID.test(id)) notFound();

  const { data: event } = await supabase
    .from("events")
    .select(
      "id, title, category, starts_at, location, description, host_id, host:profiles!host_id(display_name), rsvps(user_id, created_at, profiles(display_name))",
    )
    .eq("id", id)
    .maybeSingle();
  if (!event) notFound();

  const rsvps = [...(event.rsvps ?? [])].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  const going = rsvps.some((r) => r.user_id === user.id);
  const hostName = event.host_id
    ? (nameOf(event.host as Named) ?? "Unknown")
    : SEED_HOST_NAME;

  return (
    <div className="space-y-5">
      <Link href="/" className="link text-sm">
        ← All events
      </Link>

      <div className="card space-y-3">
        <CategoryBadge category={event.category as Category} />
        <h1 className="page-title break-words">{event.title}</h1>
        <p className="text-sm font-medium text-slate-700">
          {formatEventTime(event.starts_at)} · {event.location}
        </p>
        {event.description && (
          <p className="whitespace-pre-line break-words text-slate-700">
            {event.description}
          </p>
        )}
        <p className="muted">Hosted by {hostName}</p>
        {event.host_id === user.id && (
          <div className="pt-1">
            <DeleteEventButton eventId={event.id} />
          </div>
        )}
      </div>

      <div className="card space-y-3">
        <RsvpButton eventId={event.id} going={going} />
        <h2 className="font-semibold">{rsvps.length} going</h2>
        {rsvps.length > 0 && (
          <ul className="space-y-1 text-sm text-slate-700">
            {rsvps.map((r) => (
              <li key={r.user_id}>{nameOf(r.profiles as Named) ?? "Someone"}</li>
            ))}
          </ul>
        )}
      </div>

      <Comments eventId={event.id} />
    </div>
  );
}
