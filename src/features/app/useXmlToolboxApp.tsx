import { useEffect, useMemo, useState } from "react"
import type { Doc } from "@/types"
import type { FlatDiff, DiffNode } from "@/features/diff"
import type { InspectNode } from "@/features/analyze"
import { parseXMLSafe, formatXMLText } from "@/lib/xml"
import { buildInspectTree } from "@/features/analyze/inspect"
import { computeDifferences, computeDiffTree } from "@/features/diff/compute"
import { xmlToStringLiteral } from "@/lib/xmlToString"

function computeXmlString(text: string): { output: string; error: string } {
  if (!text.trim()) return { output: "", error: "" }
  const result = xmlToStringLiteral(text)
  if (result === null)
    return { output: "", error: "Invalid XML — fix syntax errors to see the output." }
  return { output: result, error: "" }
}

const makeDoc = (n: number): Doc => ({
  id: crypto.randomUUID?.() ?? String(Date.now() + n),
  title: `XML ${n}`,
  text: "",
  diffText: "",
})

export function useXmlToolboxApp() {
  // modes
  const [showVisualize, setShowVisualize] = useState(false)
  const [showDiff, setShowDiff] = useState(false)
  const [showAnalyze, setShowAnalyze] = useState(false)
  const [showXmlToString, setShowXmlToString] = useState(false)

  // docs/tabs
  const [docs, setDocs] = useState<Doc[]>(() => [makeDoc(1)])
  const [active, setActive] = useState<string>("")
  const activeDoc = useMemo(() => docs.find((d) => d.id === active), [docs, active])

  // format options
  const [indent, setIndent] = useState<2 | 4>(2)

  // diff state
  const [diffs, setDiffs] = useState<FlatDiff[]>([])
  const [treeNode, setTreeNode] = useState<DiffNode | null>(null)
  const [viewMode, setViewMode] = useState<"list" | "tree">("tree")
  const [diffError, setDiffError] = useState("")
  const [hasCompared, setHasCompared] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  // analyze state
  const [analyzeRoot, setAnalyzeRoot] = useState<InspectNode | null>(null)
  const [analyzeError, setAnalyzeError] = useState("")
  const [analyzeExpanded, setAnalyzeExpanded] = useState<Record<string, boolean>>({})

  // XML → string: derived reactively from active doc text
  const { output: xmlStringOutput, error: xmlStringError } = useMemo(
    () =>
      showXmlToString
        ? computeXmlString(activeDoc?.text ?? "")
        : { output: "", error: "" },
    [showXmlToString, activeDoc?.text]
  )

  // ----- helpers -----
  const resetDiff = () => {
    setHasCompared(false)
    setDiffs([])
    setTreeNode(null)
    setDiffError("")
    setExpanded({})
  }

  const resetAnalyze = () => {
    setAnalyzeRoot(null)
    setAnalyzeError("")
    setAnalyzeExpanded({})
  }

  // ----- effects -----
  useEffect(() => {
    if (!active && docs.length) setActive(docs[0].id)
  }, [docs, active])

  useEffect(() => {
    if (active && !docs.find((d) => d.id === active) && docs.length) {
      setActive(docs[docs.length - 1].id)
    }
  }, [docs, active])

  useEffect(() => {
    resetDiff()
  }, [showDiff, active, activeDoc?.text, activeDoc?.diffText])

  useEffect(() => {
    resetAnalyze()
  }, [showAnalyze, active, activeDoc?.text])

  useEffect(() => {
    if (showDiff && activeDoc && typeof activeDoc.diffText === "undefined") {
      setDiffText(activeDoc.id, "")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDiff, activeDoc?.id])

  // ----- doc actions -----
  const addTab = () => {
    const next = makeDoc(docs.length + 1)
    setDocs((p) => [...p, next])
    setActive(next.id)
  }

  const closeTab = (id: string) => {
    setDocs((p) => p.length === 1 ? [makeDoc(1)] : p.filter((d) => d.id !== id))
  }

  const setText = (id: string, text: string) => {
    setDocs((p) => p.map((d) => (d.id === id ? { ...d, text } : d)))
  }

  const setDiffText = (id: string, text: string) => {
    setDocs((p) => p.map((d) => (d.id === id ? { ...d, diffText: text } : d)))
  }

  // ----- feature actions -----
  const handleCompare = () => {
    setDiffError("")
    setDiffs([])
    setTreeNode(null)
    setHasCompared(true)

    if (!activeDoc) return

    const left = parseXMLSafe(activeDoc.text)
    if (!left.ok) {
      setDiffError(`Original XML invalid: ${left.error}`)
      return
    }

    const right = parseXMLSafe(activeDoc.diffText ?? "")
    if (!right.ok) {
      setDiffError(`Revised XML invalid: ${right.error}`)
      return
    }

    setDiffs(computeDifferences(left.value, right.value))
    setTreeNode(computeDiffTree(left.value, right.value, ""))
  }

  const handleAnalyze = () => {
    resetAnalyze()
    if (!activeDoc) return

    const parsed = parseXMLSafe(activeDoc.text)
    if (!parsed.ok) {
      setAnalyzeError(`XML invalid: ${parsed.error}`)
      return
    }

    setAnalyzeRoot(buildInspectTree(parsed.value, ""))
  }

  const prettify = (minify = false) => {
    if (!activeDoc) return

    const L = formatXMLText(activeDoc.text, { indent, minify })
    if (!L.ok) {
      alert(`Original XML invalid: ${L.error}`)
      return
    }
    setText(activeDoc.id, L.text)

    if (showDiff) {
      const R = formatXMLText(activeDoc.diffText ?? "", { indent, minify })
      if (!R.ok) {
        alert(`Revised XML invalid: ${R.error}`)
        return
      }
      setDiffText(activeDoc.id, R.text)
    }
  }

  const toggleXmlToString = () => {
    setShowXmlToString((prev) => {
      const next = !prev
      if (next) {
        setShowDiff(false)
        setShowAnalyze(false)
        setShowVisualize(false)
      }
      return next
    })
  }

  return {
    // mode state
    showVisualize,
    setShowVisualize,
    showDiff,
    setShowDiff,
    showAnalyze,
    setShowAnalyze,
    showXmlToString,
    setShowXmlToString,
    toggleXmlToString,

    // docs
    docs,
    active,
    setActive,
    activeDoc,
    addTab,
    closeTab,
    setText,
    setDiffText,

    // format options
    indent,
    setIndent,
    prettify,

    // diff
    diffs,
    treeNode,
    viewMode,
    setViewMode,
    diffError,
    hasCompared,
    expanded,
    setExpanded,
    handleCompare,
    clearDiff: resetDiff,

    // analyze
    analyzeRoot,
    analyzeError,
    analyzeExpanded,
    setAnalyzeExpanded,
    handleAnalyze,
    clearAnalyze: resetAnalyze,

    // xml → string
    xmlStringOutput,
    xmlStringError,
  }
}
