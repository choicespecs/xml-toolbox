import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { InspectNode } from "@/features/analyze"
import { InspectTree } from "@/components/analyze/InspectTree"
import type { Dispatch, SetStateAction } from "react"

type AnalyzePanelProps = {
  root: InspectNode | null
  error: string
  expanded: Record<string, boolean>
  setExpanded: Dispatch<SetStateAction<Record<string, boolean>>>
  onAnalyze: () => void
  onClear: () => void
}

export function AnalyzePanel({ root, error, expanded, setExpanded, onAnalyze, onClear }: AnalyzePanelProps) {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Analyze XML</CardTitle>
        <CardDescription>Explore elements, attributes, text content, and nested structure.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2 items-center">
          <Button onClick={onAnalyze} className="shrink-0">Analyze</Button>
          <Button variant="outline" onClick={onClear}>Clear Result</Button>
        </div>

        {error && <div className="text-sm text-destructive break-words">{error}</div>}

        {root ? (
          <InspectTree root={root} expanded={expanded} setExpanded={setExpanded} />
        ) : (
          !error && <div className="text-sm opacity-70">Click "Analyze" to inspect the left XML.</div>
        )}
      </CardContent>
      <CardFooter className="text-xs opacity-60">
        Click an element row to expand/collapse. Elements show child counts; attributes and text show values.
      </CardFooter>
    </Card>
  )
}
