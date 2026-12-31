import { useState } from "react"
import { Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  value: string
  error: string
}

export function XmlStringOutputCard({ value, error }: Props) {
  const [message, setMessage] = useState("")
  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(value)
      setMessage("Copied")
    } catch {
      setMessage("Select the output and copy manually.")
    }
    window.setTimeout(() => setMessage(""), 2000)
  }
  return (
    <Card className="flex flex-col flex-1">
      <CardHeader>
        <CardTitle>Escaped XML</CardTitle>
        <CardDescription>
          {error
            ? <span className="text-destructive">{error}</span>
            : value
            ? "Copy the escaped string below."
            : "Enter XML in the editor to see the output."}
        </CardDescription>
        <div className="flex items-center gap-2 mt-2">
          <Button size="sm" disabled={!value} onClick={copyOutput}><Copy />Copy string</Button>
          <span className="text-xs" role="status">{message}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <Textarea
          value={value}
          aria-label="Escaped XML"
          readOnly
          placeholder="Your escaped string will appear here"
          className="w-full h-full resize-none font-mono text-sm min-h-64"
        />
      </CardContent>
    </Card>
  )
}
