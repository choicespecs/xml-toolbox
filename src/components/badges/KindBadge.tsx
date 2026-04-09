import type { InspectKind } from "@/features/analyze";

const kindColors: Record<InspectKind, string> = {
  element: "bg-blue-100 text-blue-900 border-blue-300",
  attribute: "bg-purple-100 text-purple-900 border-purple-300",
  text: "bg-green-100 text-green-900 border-green-300",
};

export function KindBadge({ kind }: { kind: InspectKind }) {
  const label = kind.toUpperCase();
  const colors = kindColors[kind] ?? "bg-slate-100 text-slate-900 border-slate-300";
  return (
    <span className={`text-[10px] rounded px-1 py-0.5 border ${colors}`}>
      {label}
    </span>
  );
}
