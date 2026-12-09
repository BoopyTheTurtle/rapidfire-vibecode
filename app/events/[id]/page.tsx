import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  eventImageUrl,
  formatEventTime,
  SEED_HOST_NAME,
  type EventRow,
} from "@/lib/events";
import { CategoryBadge } from "@/components/category-badge";
import { Comments } from "@/components/comments";
import { RsvpButton } from "@/components/rsvp-button";
import { DeleteEventButton } from "@/components/delete-event-button";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Named = { display_name: string } | { display_name: string }[] | null;
const nameOf = (p: Named) => (Array.isArray(p) ? p[0]?.display_name : p?.display_name);

type EventDetail = EventRow & {
  host: Named;
  rsvps: { user_id: string; created_at: string; profiles: Named }[] | null;
};

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  if (!UUID.test(id)) notFound();

  // "profiles!host_id" names the route from event to profile: RSVPs and
  // comments link the two tables as well, so a bare "profiles" is ambiguous.
  const { data } = await supabase
    .from("events")
    .select(
      "*, host:profiles!host_id(display_name), rsvps(user_id, created_at, profiles(display_name))",
    )
    .eq("id", id)
    .maybeSingle();
  const event = data as EventDetail | null;
  if (!event) notFound();

  const rsvps = [...(event.rsvps ?? [])].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  const going = rsvps.some((r) => r.user_id === user.id);
  const hostName = event.host_id
    ? (nameOf(event.host) ?? "Unknown")
    : SEED_HOST_NAME;
  const imageUrl = eventImageUrl(event.image_path);

  return (
    <div className="space-y-5">
      <Link href="/" className="link text-sm">
        ← All events
      </Link>

      <div className="card-flush">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`Picture for ${event.title}`}
            className="max-h-96 w-full object-cover"
          />
        )}
        <div className="space-y-3 p-5">
          <CategoryBadge category={event.category} />
          <h1 className="page-title break-words">{event.title}</h1>
          <p className="text-sm font-medium text-slate-300">
            {formatEventTime(event.starts_at)}
            {event.location && ` · ${event.location}`}
          </p>
          {event.description && (
            <p className="body-text whitespace-pre-line break-words">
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
      </div>

      <div className="card space-y-3">
        <RsvpButton eventId={event.id} going={going} />
        <h2 className="font-semibold text-slate-50">{rsvps.length} going</h2>
        {rsvps.length > 0 && (
          <ul className="body-text space-y-1 text-sm">
            {rsvps.map((r) => (
              <li key={r.user_id}>{nameOf(r.profiles) ?? "Someone"}</li>
            ))}
          </ul>
        )}
      </div>

      <Comments eventId={event.id} />
    </div>
  );
}
