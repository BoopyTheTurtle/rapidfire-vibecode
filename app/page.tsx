import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { EventCard } from "@/components/event-card";
import type { EventRow } from "@/lib/events";

type FeedEvent = EventRow & { rsvps: { user_id: string }[] };

export default async function FeedPage() {
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("events")
    .select("*, rsvps(user_id)")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .returns<FeedEvent[]>();

  const events = data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title">Upcoming events</h1>
        <Link href="/events/new" className="btn shrink-0">
          Create event
        </Link>
      </div>

      {error ? (
        <p className="form-error">Could not load events. Please try again.</p>
      ) : events.length === 0 ? (
        <p className="muted">No upcoming events yet. Create the first one!</p>
      ) : (
        <ul className="space-y-3">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard
                event={event}
                goingCount={event.rsvps.length}
                isGoing={event.rsvps.some((r) => r.user_id === user.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
