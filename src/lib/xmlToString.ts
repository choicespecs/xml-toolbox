import { parseXMLSafe, formatXMLText } from "@/lib/xml";

export function xmlToStringLiteral(xmlText: string): string | null {
  const parsed = parseXMLSafe(xmlText);
  if (!parsed.ok) return null;

  // Minify to single line
  const minified = formatXMLText(xmlText, { minify: true });
  if (!minified.ok) return null;

  // Escape for use inside a double-quoted string literal
  const escaped = minified.text
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');

  return `"${escaped}"`;
}
