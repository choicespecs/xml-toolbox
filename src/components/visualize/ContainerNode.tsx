import { memo } from "react"
import { Handle, Position, type NodeProps } from "reactflow"

type Row = { key: string; type: string; value?: string }
type Data = {
  title: string
  kind: "element"
  count?: number
  note?: string
  rows: Row[]
}

function Pill({ children }: { children: string }) {
  return (
    <span className="text-[10px] rounded px-1 py-0.5 bg-slate-100 border border-slate-300">
      {children}
    </span>
  )
}

export default memo(function ContainerNode({ data }: NodeProps<Data>) {
  const { title, count, note, rows } = data

  return (
    <div className="relative rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
      <Handle type="target" position={Position.Left} id="in" />
      <Handle type="source" position={Position.Right} id="out" />

      {/* header */}
      <div className="px-3 py-2 bg-accent text-primary border-b flex items-center justify-between">
        <div className="font-mono text-xs font-semibold truncate" title={title}>
          {`<${title}>`}
        </div>
        <div className="flex items-center gap-1">
          <Pill>ELEMENT</Pill>
          {typeof count === "number" && (
            <Pill>{`${count} child${count !== 1 ? "ren" : ""}`}</Pill>
          )}
          {note && <Pill>{note}</Pill>}
        </div>
      </div>

      {/* rows */}
      {rows.length ? (
        <div className="text-xs">
          <div className="grid grid-cols-[auto_1fr] gap-x-3 px-3 py-2">
            {rows.map((r) => (
              <div key={r.key} className="contents">
                <div className="font-mono truncate text-muted-foreground" title={r.key}>{r.key}</div>
                <div className="font-mono truncate" title={r.value ?? ""}>{r.value ?? ""}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-[11px] opacity-70 px-3 py-2">No attributes or text</div>
      )}
    </div>
  )
})
