import type { Category } from "@/lib/events";

const STYLES: Record<Category, { emoji: string; className: string }> = {
  "Ski trip": { emoji: "⛷️", className: "bg-sky-100 text-sky-800" },
  Hangout: { emoji: "🛋️", className: "bg-emerald-100 text-emerald-800" },
  Karaoke: { emoji: "🎤", className: "bg-fuchsia-100 text-fuchsia-800" },
  Dinner: { emoji: "🍝", className: "bg-amber-100 text-amber-800" },
  Other: { emoji: "✨", className: "bg-slate-100 text-slate-700" },
};

export function CategoryBadge({ category }: { category: Category }) {
  const style = STYLES[category] ?? STYLES.Other;
  return (
    <span className={`badge ${style.className}`}>
      {style.emoji} {category}
    </span>
  );
}
