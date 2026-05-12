import { LucideIcon } from "lucide-react";

interface SuggestionCardProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  accent?: "violet" | "emerald" | "amber" | "red" | "sky" | "zinc";
}

const ACCENT_MAP = {
  violet: {
    border: "border-violet-500/20",
    bg: "bg-violet-500/10",
    icon: "text-violet-400",
    tag: "bg-violet-500/20 text-violet-300",
  },
  emerald: {
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/10",
    icon: "text-emerald-400",
    tag: "bg-emerald-500/20 text-emerald-300",
  },
  amber: {
    border: "border-amber-500/20",
    bg: "bg-amber-500/10",
    icon: "text-amber-400",
    tag: "bg-amber-500/20 text-amber-300",
  },
  red: {
    border: "border-red-500/20",
    bg: "bg-red-500/10",
    icon: "text-red-400",
    tag: "bg-red-500/20 text-red-300",
  },
  sky: {
    border: "border-sky-500/20",
    bg: "bg-sky-500/10",
    icon: "text-sky-400",
    tag: "bg-sky-500/20 text-sky-300",
  },
  zinc: {
    border: "border-zinc-500/20",
    bg: "bg-zinc-800",
    icon: "text-zinc-400",
    tag: "bg-zinc-700 text-zinc-300",
  },
};

export function SuggestionCard({ icon: Icon, title, children, accent = "zinc" }: SuggestionCardProps) {
  const colors = ACCENT_MAP[accent];

  return (
    <div className={`rounded-xl border ${colors.border} bg-zinc-900 p-5`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${colors.bg}`}>
          <Icon className={`h-4 w-4 ${colors.icon}`} />
        </div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
}

export function TagList({ items, accent = "zinc" }: { items: string[]; accent?: SuggestionCardProps["accent"] }) {
  const colors = ACCENT_MAP[accent ?? "zinc"];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={i} className={`rounded-full px-3 py-1 text-xs font-medium ${colors.tag}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500" />
          {item}
        </li>
      ))}
    </ul>
  );
}
