import Link from "next/link";
import { CategoryBadge } from "@/components/category-badge";
import { eventImageUrl, formatEventTime, type EventRow } from "@/lib/events";

export function EventCard({
  event,
  goingCount,
  isGoing,
}: {
  event: EventRow;
  goingCount: number;
  isGoing: boolean;
}) {
  const imageUrl = eventImageUrl(event.image_path);

  return (
    <Link
      href={`/events/${event.id}`}
      className="card-flush block transition hover:border-indigo-500/60"
    >
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" loading="lazy" className="h-40 w-full object-cover" />
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={event.category} />
          {isGoing && (
            <span className="badge bg-indigo-500/20 text-indigo-300">
              You&apos;re going
            </span>
          )}
        </div>
        <h2 className="mt-2 text-lg font-semibold break-words text-slate-50">
          {event.title}
        </h2>
        <p className="muted mt-1">{formatEventTime(event.starts_at)}</p>
        {event.location && <p className="muted break-words">{event.location}</p>}
        <p className="mt-2 text-sm font-medium text-slate-300">
          {goingCount} going
        </p>
      </div>
    </Link>
  );
}
