const STYLES: Record<string, { emoji: string; className: string }> = {
  "Ski trip": { emoji: "⛷️", className: "bg-sky-500/15 text-sky-300" },
  Hike: { emoji: "🥾", className: "bg-lime-500/15 text-lime-300" },
  Sports: { emoji: "⚽", className: "bg-green-500/15 text-green-300" },
  Hangout: { emoji: "🛋️", className: "bg-emerald-500/15 text-emerald-300" },
  Party: { emoji: "🎉", className: "bg-pink-500/15 text-pink-300" },
  Drinks: { emoji: "🍻", className: "bg-yellow-500/15 text-yellow-300" },
  Dinner: { emoji: "🍝", className: "bg-amber-500/15 text-amber-300" },
  Coffee: { emoji: "☕", className: "bg-orange-500/15 text-orange-300" },
  Karaoke: { emoji: "🎤", className: "bg-fuchsia-500/15 text-fuchsia-300" },
  Concert: { emoji: "🎶", className: "bg-purple-500/15 text-purple-300" },
  "Movie night": { emoji: "🎬", className: "bg-red-500/15 text-red-300" },
  "Game night": { emoji: "🎲", className: "bg-violet-500/15 text-violet-300" },
  Trip: { emoji: "🧳", className: "bg-cyan-500/15 text-cyan-300" },
  Workshop: { emoji: "🛠️", className: "bg-teal-500/15 text-teal-300" },
};

// A category the Host wrote themselves gets the neutral style.
const CUSTOM = { emoji: "✨", className: "bg-slate-500/20 text-slate-200" };

export function CategoryBadge({ category }: { category: string }) {
  const style = STYLES[category] ?? CUSTOM;
  return (
    <span className={`badge ${style.className}`}>
      {style.emoji} {category}
    </span>
  );
}
