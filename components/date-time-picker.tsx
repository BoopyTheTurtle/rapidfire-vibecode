const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0"),
);

// A date field plus hour and minute selects, with minutes in steps of five.
// Submits three fields: date, hour, minute.
export function DateTimePicker() {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium text-slate-300">Date and time</legend>
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="input min-w-40 flex-1"
          type="date"
          name="date"
          required
          aria-label="Date"
        />
        <div className="flex items-center gap-1">
          <select
            className="input w-auto"
            name="hour"
            defaultValue="19"
            aria-label="Hour"
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <span className="text-slate-400">:</span>
          <select
            className="input w-auto"
            name="minute"
            defaultValue="00"
            aria-label="Minute"
          >
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );
}
