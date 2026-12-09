"use client";

import { useFormStatus } from "react-dom";
import { deleteEvent } from "@/app/events/[id]/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-danger">
      Delete event
    </button>
  );
}

export function DeleteEventButton({ eventId }: { eventId: string }) {
  return (
    <form
      action={deleteEvent.bind(null, eventId)}
      onSubmit={(e) => {
        if (!confirm("Delete this event? This cannot be undone.")) {
          e.preventDefault();
        }
      }}
    >
      <Submit />
    </form>
  );
}
