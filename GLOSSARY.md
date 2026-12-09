# Rapidfire Events

An internal demo app where signed-in users post events and say whether they are coming.

## Language

**User**:
A person with an account, known to others by a display name.
_Avoid_: Member, account, profile

**Event**:
A planned get-together with a title, category, date and time, location, and description.
_Avoid_: Post, meetup, activity

**Host**:
The user who created an event. A seed event has no host.
_Avoid_: Owner, organiser, creator, author

**Category**:
The fixed type a host picks for an event: Ski trip, Hangout, Karaoke, Dinner, or Other.
_Avoid_: Template, boilerplate event, tag, type

**Seed event**:
A ready-made, hostless event placed in the database so the feed is never empty.
_Avoid_: Boilerplate event, sample, demo event

**RSVP**:
A user's statement that they are going to an event. A user either has one for an event or has none.
_Avoid_: Attendance, signup, response, vote

**Comment**:
A plain-text remark a user leaves on an event.
_Avoid_: Reply, message, review

**Feed**:
The single list of all upcoming events, which every signed-in user sees.
_Avoid_: Timeline, home, wall
