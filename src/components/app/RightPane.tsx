import type { Dispatch, SetStateAction } from "react"
import type { FlatDiff, DiffNode } from "@/features/diff"
import type { InspectNode } from "@/features/analyze"
import { DiffPanel } from "@/components/diff/DiffPanel"
import { AnalyzePanel } from "@/components/analyze/AnalyzePanel"
import VisualizerPanel from "@/components/visualize/VisualizerPanel"
import { XmlStringOutputCard } from "@/components/app/XmlStringOutputCard"

type Props = {
  showDiff: boolean
  showAnalyze: boolean
  showVisualize: boolean
  showXmlToString: boolean

  // xml → string
  xmlStringOutput: string
  xmlStringError: string

  // visualize
  xmlText: string

  // diff
  diffs: FlatDiff[]
  treeNode: DiffNode | null
  viewMode: "list" | "tree"
  setViewMode: (m: "list" | "tree") => void
  diffError: string
  hasCompared: boolean
  expanded: Record<string, boolean>
  setExpanded: Dispatch<SetStateAction<Record<string, boolean>>>
  onCompare: () => void
  onClearDiff: () => void

  // analyze
  analyzeRoot: InspectNode | null
  analyzeError: string
  analyzeExpanded: Record<string, boolean>
  setAnalyzeExpanded: Dispatch<SetStateAction<Record<string, boolean>>>
  onAnalyze: () => void
  onClearAnalyze: () => void
}

export function RightPane(props: Props) {
  const {
    showDiff,
    showAnalyze,
    showVisualize,
    showXmlToString,

    xmlStringOutput,
    xmlStringError,
    xmlText,

    diffs,
    treeNode,
    viewMode,
    setViewMode,
    diffError,
    hasCompared,
    expanded,
    setExpanded,
    onCompare,
    onClearDiff,

    analyzeRoot,
    analyzeError,
    analyzeExpanded,
    setAnalyzeExpanded,
    onAnalyze,
    onClearAnalyze,
  } = props

  return (
    <div className="w-1/2 flex flex-col p-4 overflow-y-auto">
      {showXmlToString && (
        <XmlStringOutputCard value={xmlStringOutput} error={xmlStringError} />
      )}

      {showDiff && (
        <DiffPanel
          diffs={diffs}
          treeNode={treeNode}
          viewMode={viewMode}
          setViewMode={setViewMode}
          diffError={diffError}
          hasCompared={hasCompared}
          expanded={expanded}
          setExpanded={setExpanded}
          onCompare={onCompare}
          onClear={onClearDiff}
        />
      )}

      {showAnalyze && (
        <AnalyzePanel
          root={analyzeRoot}
          error={analyzeError}
          expanded={analyzeExpanded}
          setExpanded={setAnalyzeExpanded}
          onAnalyze={onAnalyze}
          onClear={onClearAnalyze}
        />
      )}

      {showVisualize && <VisualizerPanel xmlText={xmlText} />}
    </div>
  )
}
