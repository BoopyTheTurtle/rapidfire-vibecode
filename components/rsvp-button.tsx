"use client";

import { useFormStatus } from "react-dom";
import { toggleRsvp } from "@/app/events/[id]/actions";

function Submit({ going }: { going: boolean }) {
  const { pending } = useFormStatus();
  if (going) {
    return (
      <button type="submit" disabled={pending} className="btn-secondary">
        ✓ You&apos;re going · Cancel
      </button>
    );
  }
  return (
    <button type="submit" disabled={pending} className="btn w-full sm:w-auto">
      I&apos;m going
    </button>
  );
}

export function RsvpButton({
  eventId,
  going,
}: {
  eventId: string;
  going: boolean;
}) {
  return (
    <form action={toggleRsvp.bind(null, eventId)}>
      <Submit going={going} />
    </form>
  );
}
