import Link from "next/link";
import { CategoryBadge } from "@/components/category-badge";
import { formatEventTime, type EventRow } from "@/lib/events";

export function EventCard({
  event,
  goingCount,
  isGoing,
}: {
  event: EventRow;
  goingCount: number;
  isGoing: boolean;
}) {
  return (
    <Link
      href={`/events/${event.id}`}
      className="card block transition hover:border-indigo-300 hover:shadow"
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={event.category} />
        {isGoing && (
          <span className="badge bg-indigo-100 text-indigo-800">
            You&apos;re going
          </span>
        )}
      </div>
      <h2 className="mt-2 text-lg font-semibold break-words">{event.title}</h2>
      <p className="muted mt-1">{formatEventTime(event.starts_at)}</p>
      {event.location && <p className="muted break-words">{event.location}</p>}
      <p className="mt-2 text-sm font-medium text-slate-700">
        {goingCount} going
      </p>
    </Link>
  );
}
