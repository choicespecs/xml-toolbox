import { LeftEditors } from "@/components/app/LeftEditors"
import { TopBar } from "@/components/app/TopBar"
import { RightPane } from "@/components/app/RightPane"
import { useXmlToolboxApp } from "@/features/app/useXmlToolboxApp"

export default function App() {
  const app = useXmlToolboxApp()

  const split = app.showDiff || app.showAnalyze || app.showVisualize || app.showXmlToString
  return (
    <div className="workbench">
      <TopBar
        showDiff={app.showDiff}
        setShowDiff={app.setShowDiff}
        showAnalyze={app.showAnalyze}
        setShowAnalyze={app.setShowAnalyze}
        showVisualize={app.showVisualize}
        setShowVisualize={app.setShowVisualize}
        showXmlToString={app.showXmlToString}
        indent={app.indent}
        setIndent={app.setIndent}
        setShowXmlToString={app.setShowXmlToString}
        prettify={app.prettify}
      />

      <div className={split ? "workspace split" : "workspace"}>
        {/* Left editor */}
        <div className="editor-panel">
          <LeftEditors
            docs={app.docs}
            active={app.active}
            onActiveChange={app.setActive}
            onAddTab={app.addTab}
            onCloseTab={app.closeTab}
            onSetText={app.setText}
            onSetDiffText={app.setDiffText}
            showDiff={app.showDiff}
          />
        </div>

        {/* Right side */}
        {split && <RightPane
          showDiff={app.showDiff}
          showAnalyze={app.showAnalyze}
          showVisualize={app.showVisualize}
          showXmlToString={app.showXmlToString}
          xmlStringOutput={app.xmlStringOutput}
          xmlStringError={app.xmlStringError}
          xmlText={app.activeDoc?.text ?? ""}
          diffs={app.diffs}
          treeNode={app.treeNode}
          viewMode={app.viewMode}
          setViewMode={app.setViewMode}
          diffError={app.diffError}
          hasCompared={app.hasCompared}
          expanded={app.expanded}
          setExpanded={app.setExpanded}
          onCompare={app.handleCompare}
          onClearDiff={app.clearDiff}
          analyzeRoot={app.analyzeRoot}
          analyzeError={app.analyzeError}
          analyzeExpanded={app.analyzeExpanded}
          setAnalyzeExpanded={app.setAnalyzeExpanded}
          onAnalyze={app.handleAnalyze}
          onClearAnalyze={app.clearAnalyze}
        />}
      </div>
    </div>
  )
}
