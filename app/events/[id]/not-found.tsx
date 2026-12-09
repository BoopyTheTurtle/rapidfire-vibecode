import Link from "next/link";

export default function EventNotFound() {
  return (
    <div className="space-y-3 py-10 text-center">
      <h1 className="page-title">Event not found</h1>
      <p className="muted">It may have been deleted, or the link is wrong.</p>
      <Link href="/" className="link">
        ← All events
      </Link>
    </div>
  );
}
