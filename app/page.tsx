import { requireUser } from "@/lib/auth";

// Placeholder feed. Ticket #3 replaces this.
export default async function FeedPage() {
  await requireUser();
  return <h1 className="page-title">Upcoming events</h1>;
}
