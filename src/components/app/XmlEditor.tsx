import CodeMirror from "@uiw/react-codemirror"
import { xml } from "@codemirror/lang-xml"
import { EditorView } from "@codemirror/view"

const baseTheme = EditorView.theme({
  "&": {
    height: "100%",
    fontSize: "14px",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  ".cm-scroller": { overflow: "auto", lineHeight: "1.7" },
  ".cm-content": { padding: "14px 0" },
})

const extensions = [xml(), baseTheme]

type Props = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function XmlEditor({ value, onChange, placeholder }: Props) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      placeholder={placeholder}
      height="100%"
      style={{ height: "100%", overflow: "hidden" }}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: true,
        highlightActiveLineGutter: true,
        bracketMatching: true,
        autocompletion: false,
      }}
    />
  )
}
