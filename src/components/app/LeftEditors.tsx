import { useEffect, useRef, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Plus, X, CodeXml, FolderOpen, FileCode2, FlaskConical } from "lucide-react"
import type { Doc } from "@/types"
import { XmlEditor } from "@/components/app/XmlEditor"

const example = `<?xml version="1.0" encoding="UTF-8"?>
<catalog>
  <book id="101" available="true">
    <title>Distributed Systems</title>
    <price currency="USD">42.00</price>
  </book>
  <book id="102" available="false">
    <title>Network Programming</title>
    <price currency="USD">36.00</price>
  </book>
</catalog>`

type LeftEditorsProps = {
  docs: Doc[]
  active: string
  onActiveChange: (id: string) => void
  onAddTab: () => void
  onCloseTab: (id: string) => void
  onSetText: (id: string, text: string) => void
  onSetDiffText: (id: string, text: string) => void
  showDiff: boolean
}

export function LeftEditors({
  docs,
  active,
  onActiveChange,
  onAddTab,
  onCloseTab,
  onSetText,
  onSetDiffText,
  showDiff,
}: LeftEditorsProps) {
  const file = useRef<HTMLInputElement>(null)
  const stripRef = useRef<HTMLDivElement | null>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const updateScrollAffordances = () => {
    const el = stripRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    setCanLeft(scrollLeft > 2)
    setCanRight(scrollLeft + clientWidth < scrollWidth - 2)
  }

  useEffect(() => {
    updateScrollAffordances()
    const el = stripRef.current
    if (!el) return
    const onScroll = () => updateScrollAffordances()
    el.addEventListener("scroll", onScroll)
    const onResize = () => {
      el.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" })
      updateScrollAffordances()
    }
    window.addEventListener("resize", onResize)
    return () => {
      el.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  useEffect(() => { updateScrollAffordances() }, [docs])

  const doc = docs.find(d => d.id === active)
  useEffect(() => {
    stripRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [active])

  const lines = doc?.text.split("\n").length ?? 1
  return (
    <Tabs value={active} onValueChange={(val) => onActiveChange(val)} className="flex flex-col flex-1 min-h-0 gap-0">
      <div className="document-strip flex items-center border-b gap-1">
        <div className="shrink-0 pl-2">
          <Button type="button" size="icon" variant="ghost" className="h-7 w-7"
            onClick={() => {
              const el = stripRef.current
              if (el) el.scrollBy({ left: -Math.floor(el.clientWidth * 0.9), behavior: "smooth" })
            }}
            aria-label="Scroll tabs left" disabled={!canLeft}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        <div ref={stripRef} className="flex-1 min-w-0 overflow-x-auto">
          <TabsList className="flex h-11 bg-transparent p-0 px-2 gap-1 whitespace-nowrap">
            {docs.map((d) => (
              <div key={d.id} className="doc-tab inline-flex">
                <TabsTrigger value={d.id} className="group relative rounded-t px-3 py-2 data-[state=active]:bg-muted">
                  <FileCode2 size={15} /><span className="max-w-[8rem] truncate">{d.title}</span>
                </TabsTrigger>
                  <button type="button"
                    className="mr-2 h-5 w-5 opacity-60 hover:opacity-100 cursor-pointer inline-flex items-center justify-center"
                    onClick={(e) => { e.stopPropagation(); onCloseTab(d.id) }}
                    aria-label={`Close ${d.title}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
              </div>
            ))}
          </TabsList>
        </div>

        <div className="shrink-0">
          <Button type="button" size="icon" variant="ghost" className="h-7 w-7"
            onClick={() => {
              const el = stripRef.current
              if (el) el.scrollBy({ left: Math.floor(el.clientWidth * 0.9), behavior: "smooth" })
            }}
            aria-label="Scroll tabs right" disabled={!canRight}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-2 shrink-0">
          <Button size="sm" variant="outline" onClick={onAddTab}>
            <Plus className="mr-1 h-4 w-4" /> New
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        {docs.map((d) => (
          <TabsContent key={d.id} value={d.id} className="h-full m-0">
            {!showDiff ? (
              <div className="editor-body relative h-full overflow-hidden">
                <XmlEditor
                  value={d.text}
                  onChange={(v) => onSetText(d.id, v)}
                />
                {!d.text && (
                  <div className="welcome absolute inset-0 grid place-content-center justify-items-center pointer-events-none">
                    <div className="paper"><CodeXml size={38} /></div>
                    <h2 className="text-xl font-semibold tracking-tight">Start with XML</h2>
                    <p className="text-sm text-muted-foreground mt-1 mb-5">Click the editor to type or paste XML.</p>
                    <div className="flex gap-2 pointer-events-auto">
                      <Button onClick={() => file.current?.click()}><FolderOpen/>Open file</Button>
                      <input hidden ref={file} type="file" accept=".xml,application/xml,text/xml" onChange={async e => {
                        const selected = e.target.files?.[0]
                        e.target.value = ""
                        if (!selected) return
                        try { onSetText(d.id, await selected.text()) }
                        catch { alert("Could not read the selected file.") }
                      }}/>
                      <Button variant="outline" onClick={() => onSetText(d.id, example)}><FlaskConical/>Load sample</Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-rows-2 h-full min-h-0">
                <div className="compare-source"><h2>Original</h2>
                  <XmlEditor
                    value={d.text}
                    onChange={(v) => onSetText(d.id, v)}
                    placeholder="<root><!-- source / baseline XML --></root>"
                  />
                </div>
                <div className="compare-source"><h2>Revised</h2>
                  <XmlEditor
                    value={d.diffText ?? ""}
                    onChange={(v) => onSetDiffText(d.id, v)}
                    placeholder="<root><!-- target XML to compare --></root>"
                  />
                </div>
              </div>
            )}
          </TabsContent>
        ))}
      </div>
      {doc && <footer className="editor-status">
        <strong>XML</strong>
        <span>{lines.toLocaleString()} {lines === 1 ? "line" : "lines"} · {doc.text.length.toLocaleString()} chars</span>
        {showDiff && !doc.text && <Button variant="ghost" size="sm" onClick={() => {
          onSetText(active, example)
          if (showDiff && !doc.diffText) onSetDiffText(active, example.replace("42.00", "39.00"))
        }}><FlaskConical />Load sample</Button>}
      </footer>}
    </Tabs>
  )
}
