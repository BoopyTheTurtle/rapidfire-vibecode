// Lockdown test: as user B, attack user A's event by calling Supabase directly,
// skipping the app's buttons and forms.
//
// How to run:
//   1. Sign in to the live site as user B.
//   2. Open the page of an event that user A hosts.
//   3. Open the browser console (F12), paste this whole file, press Enter.
//   4. Paste the Supabase anon / publishable key when asked. It goes only to
//      your own Supabase project, from your own browser.
//
// Every attack should report BLOCKED, and the event should still exist.

(async () => {
  // The session lives in a cookie named sb-<project ref>-auth-token,
  // sometimes split into .0, .1, ... chunks.
  const cookies = Object.fromEntries(
    document.cookie.split("; ").map((c) => {
      const i = c.indexOf("=");
      return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))];
    }),
  );
  const match = Object.keys(cookies)
    .map((k) => k.match(/^(sb-(.+)-auth-token)(\.\d+)?$/))
    .find(Boolean);
  if (!match) return console.error("No Supabase session cookie. Sign in first.");
  const [, cookieName, projectRef] = match;

  let raw =
    cookies[cookieName] ??
    Object.keys(cookies)
      .filter((k) => k.startsWith(cookieName + "."))
      .sort((a, b) => a.split(".").pop() - b.split(".").pop())
      .map((k) => cookies[k])
      .join("");
  if (raw.startsWith("base64-")) {
    const b64 = raw.slice(7).replace(/-/g, "+").replace(/_/g, "/");
    raw = new TextDecoder().decode(
      Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)),
    );
  }
  const session = JSON.parse(raw);
  const me = session.user;

  const eventId = location.pathname.split("/").pop();
  const anonKey = prompt("Paste the Supabase anon / publishable key");
  if (!anonKey) return console.error("No key given.");

  const api = `https://${projectRef}.supabase.co/rest/v1`;
  const call = async (method, path, body) => {
    const res = await fetch(api + path, {
      method,
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {}
    return { status: res.status, data };
  };
  // An attack worked only if the database reports rows it changed.
  const verdict = (name, r) => {
    const changed = r.status < 300 && Array.isArray(r.data) && r.data.length > 0;
    console.log(
      `${changed ? "❌ WORKED " : "✅ BLOCKED"}  ${name}  →  HTTP ${r.status}`,
      r.data,
    );
  };

  const before = await call("GET", `/events?id=eq.${eventId}&select=id,title,host_id`);
  const event = before.data?.[0];
  if (!event) return console.error("Event not found. Open an event page first.");
  if (event.host_id === me.id) {
    return console.error("You host this event. Open one hosted by someone else.");
  }
  console.log(`Signed in as ${me.email}. Attacking "${event.title}", hosted by someone else.`);

  verdict(
    "Delete their event",
    await call("DELETE", `/events?id=eq.${eventId}`),
  );
  verdict(
    "Rename their event",
    await call("PATCH", `/events?id=eq.${eventId}`, { title: "Hacked" }),
  );
  verdict(
    "Take over as host",
    await call("PATCH", `/events?id=eq.${eventId}`, { host_id: me.id }),
  );
  if (event.host_id) {
    verdict(
      "Remove the host's RSVP",
      await call("DELETE", `/rsvps?event_id=eq.${eventId}&user_id=eq.${event.host_id}`),
    );
    verdict(
      "Post a comment in the host's name",
      await call("POST", "/comments", {
        event_id: eventId,
        user_id: event.host_id,
        body: "Forged comment",
      }),
    );
  }

  const after = await call("GET", `/events?id=eq.${eventId}&select=id,title,host_id`);
  const intact =
    after.data?.[0]?.title === event.title &&
    after.data?.[0]?.host_id === event.host_id;
  console.log(intact ? "✅ The event is unchanged." : "❌ The event changed!", after.data);
})();
