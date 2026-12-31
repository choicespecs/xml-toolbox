import { Button } from "@/components/ui/button"
import { CodeXml, FileCode2, ChartNoAxesColumn, Workflow, Quote, SplitSquareHorizontal, WandSparkles, FoldVertical } from "lucide-react"
import type { Dispatch, SetStateAction } from "react"

type TopBarProps = {
  showDiff: boolean
  setShowDiff: Dispatch<SetStateAction<boolean>>
  showAnalyze: boolean
  setShowAnalyze: Dispatch<SetStateAction<boolean>>
  showVisualize: boolean
  setShowVisualize: Dispatch<SetStateAction<boolean>>
  showXmlToString: boolean
  setShowXmlToString: Dispatch<SetStateAction<boolean>>
  indent: 2 | 4
  setIndent: Dispatch<SetStateAction<2 | 4>>
  prettify: (minify?: boolean) => void
}

export function TopBar({
  showDiff,
  setShowDiff,
  showAnalyze,
  setShowAnalyze,
  showVisualize,
  setShowVisualize,
  showXmlToString,
  setShowXmlToString,
  indent,
  setIndent,
  prettify,
}: TopBarProps) {
  const tools = [
    { label: "Editor", icon: FileCode2, active: !showDiff && !showAnalyze && !showVisualize && !showXmlToString },
    { label: "Diff", icon: SplitSquareHorizontal, active: showDiff },
    { label: "Analyze", icon: ChartNoAxesColumn, active: showAnalyze },
    { label: "Visualize", icon: Workflow, active: showVisualize },
    { label: "XML → String", icon: Quote, active: showXmlToString },
  ]

  return (
    <>
      <header className="flex items-center flex-wrap gap-x-7 px-4 md:px-6 border-b">
        <h1 className="flex items-center gap-2.5 font-bold tracking-tight text-lg py-3">
          <CodeXml className="size-8 p-1.5 bg-primary text-white rounded-lg" strokeWidth={2.5}/>
          XML Toolbox
        </h1>
        <nav className="flex w-full md:w-auto justify-between overflow-auto gap-2 md:gap-6" aria-label="XML tools">
          {tools.map(({label, icon: Icon, active}) => (
            <button key={label} aria-pressed={active}
              className="flex flex-col md:flex-row gap-1 md:gap-2 items-center whitespace-nowrap h-12 md:h-16 text-xs md:text-sm font-medium border-b-2 border-transparent text-muted-foreground hover:text-primary aria-pressed:text-primary aria-pressed:border-primary"
              onClick={() => {
                setShowDiff(label === "Diff" && !active)
                setShowAnalyze(label === "Analyze" && !active)
                setShowVisualize(label === "Visualize" && !active)
                setShowXmlToString(label === "XML → String" && !active)
              }}>
              <Icon size={16}/>{label}
            </button>
          ))}
        </nav>
      </header>
      <div className="flex flex-wrap items-center gap-2 px-3 md:px-6 pt-3 md:pt-5 bg-muted">
        <Button size="sm" onClick={() => prettify(false)}><WandSparkles/>Prettify</Button>
        <Button size="sm" variant="outline" onClick={() => prettify(true)}><FoldVertical/>Minify</Button>
        <div className="flex gap-4 items-center text-sm md:ml-auto text-muted-foreground">
          <select aria-label="Indentation" className="border rounded-md bg-background px-2 h-8"
            value={indent} onChange={e => setIndent(e.target.value === "4" ? 4 : 2)}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
          </select>
        </div>
      </div>
    </>
  )
}
