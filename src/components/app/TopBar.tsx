
import { CodeXml, FileCode2, GitCompare, ListTree, Network, Quote, WandSparkles, Minimize2 } from "lucide-react"
import type { Dispatch, SetStateAction } from "react"

type TopBarProps = {
  showDiff: boolean
  setShowDiff: Dispatch<SetStateAction<boolean>>
  showAnalyze: boolean
  setShowAnalyze: Dispatch<SetStateAction<boolean>>
  showVisualize: boolean
  setShowVisualize: Dispatch<SetStateAction<boolean>>
  showXmlToString: boolean
  toggleXmlToString: () => void
  setShowXmlToString: Dispatch<SetStateAction<boolean>>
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
  toggleXmlToString,
  setShowXmlToString,
  prettify,
}: TopBarProps) {
  const modes = [
    { label: "Editor", icon: FileCode2, active: !showDiff && !showAnalyze && !showVisualize && !showXmlToString },
    { label: "Compare", icon: GitCompare, active: showDiff },
    { label: "Analyze", icon: ListTree, active: showAnalyze },
    { label: "Visualize", icon: Network, active: showVisualize },
    { label: "XML → String", icon: Quote, active: showXmlToString },
  ]
  return (
    <header className="tool-header">
      <h1><CodeXml /> XML Toolbox</h1>
      <nav aria-label="XML tools">
        {modes.map(({ label, icon: Icon, active }) => (
          <button key={label} aria-pressed={active} onClick={() => {
            if (label === "XML → String") return toggleXmlToString()
            setShowDiff(label === "Compare" && !active)
            setShowAnalyze(label === "Analyze" && !active)
            setShowVisualize(label === "Visualize" && !active)
            setShowXmlToString(false)
          }}>
            <Icon />{label}
          </button>
        ))}
      </nav>
      <div className="format-actions">
        <button onClick={() => prettify(false)}><WandSparkles />Format</button>
        <button onClick={() => prettify(true)}><Minimize2 />Minify</button>
      </div>
    </header>
  )
}
