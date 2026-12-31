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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Analyze XML</CardTitle>
        <CardDescription>Explore elements, attributes, text content, and nested structure.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          <Button onClick={onAnalyze} className="shrink-0">Run analysis</Button>
          <Button variant="outline" onClick={onClear}>Clear</Button>
        </div>

        {error && <div className="text-sm text-destructive break-words">{error}</div>}

        {root ? (
          <InspectTree root={root} expanded={expanded} setExpanded={setExpanded} />
        ) : (
          !error && <div className="text-sm opacity-70">Run analysis to see the document tree.</div>
        )}
      </CardContent>
      <CardFooter className="text-xs opacity-60">
        Select an element to show or hide its children.
      </CardFooter>
    </Card>
  )
}
