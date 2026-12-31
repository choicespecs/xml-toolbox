export function Pill({ ok }: { ok: boolean }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
      {ok ? "Same" : "Changed"}
    </span>
  )
}
