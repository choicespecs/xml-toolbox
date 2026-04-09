import type { XMLElement } from "@/types";
import type { InspectKind } from "@/features/analyze";

// ---- DOM helpers ----

function domElementToXMLElement(el: Element): XMLElement {
  const attrs: Record<string, string> = {};
  for (const attr of Array.from(el.attributes)) {
    attrs[attr.name] = attr.value;
  }

  const children: XMLElement[] = [];
  const textParts: string[] = [];

  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      children.push(domElementToXMLElement(node as Element));
    } else if (
      node.nodeType === Node.TEXT_NODE ||
      node.nodeType === Node.CDATA_SECTION_NODE
    ) {
      const t = node.textContent?.trim() ?? "";
      if (t) textParts.push(t);
    }
  }

  return {
    tag: el.tagName,
    attrs,
    children,
    text: textParts.join(" "),
  };
}

// ---- Parse ----

export function parseXMLSafe(src: string):
  | { ok: true; value: XMLElement }
  | { ok: false; error: string } {
  const trimmed = src.trim();
  if (!trimmed) {
    return { ok: true, value: { tag: "root", attrs: {}, children: [], text: "" } };
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, "text/xml");
    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      const errorText = parseError.textContent ?? "XML parse error";
      const firstLine = errorText.split("\n")[0].trim();
      return { ok: false, error: firstLine || errorText };
    }
    return { ok: true, value: domElementToXMLElement(doc.documentElement) };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: msg };
  }
}

// ---- Format / Prettify ----

function escapeAttrValue(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeTextContent(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function xmlElementToString(
  el: XMLElement,
  level: number,
  indentSize: number
): string {
  const spaces = indentSize >= 0 ? " ".repeat(indentSize * level) : "";
  const nl = indentSize >= 0 ? "\n" : "";

  const attrStr = Object.entries(el.attrs)
    .map(([k, v]) => ` ${k}="${escapeAttrValue(v)}"`)
    .join("");

  const hasChildren = el.children.length > 0;
  const hasText = el.text.length > 0;

  if (!hasChildren && !hasText) {
    return `${spaces}<${el.tag}${attrStr}/>`;
  }

  if (!hasChildren && hasText) {
    return `${spaces}<${el.tag}${attrStr}>${escapeTextContent(el.text)}</${el.tag}>`;
  }

  const childLines = el.children
    .map((c) => xmlElementToString(c, level + 1, indentSize))
    .join(nl);

  if (hasText) {
    const textLine = indentSize >= 0
      ? `${" ".repeat(indentSize * (level + 1))}${escapeTextContent(el.text)}`
      : escapeTextContent(el.text);
    return `${spaces}<${el.tag}${attrStr}>${nl}${textLine}${nl}${childLines}${nl}${spaces}</${el.tag}>`;
  }

  return `${spaces}<${el.tag}${attrStr}>${nl}${childLines}${nl}${spaces}</${el.tag}>`;
}

export function formatXMLText(
  src: string,
  {
    indent = 2,
    minify = false,
  }: { indent?: number; minify?: boolean } = {}
): { ok: true; text: string } | { ok: false; error: string } {
  const parsed = parseXMLSafe(src);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const body = xmlElementToString(parsed.value, 0, minify ? -1 : indent);
  const text = minify ? body : `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
  return { ok: true, text };
}

// ---- Render helpers ----

export function renderXMLVal(v: string | undefined): string {
  if (v === undefined) return "(missing)";
  return v;
}

export function kindOf(_el: XMLElement): InspectKind {
  return "element";
}

export function previewXMLElement(el: XMLElement): string {
  if (el.text) return el.text.length > 60 ? el.text.slice(0, 57) + "..." : el.text;
  const attrKeys = Object.keys(el.attrs);
  if (attrKeys.length) {
    const shown = attrKeys.slice(0, 3).map((k) => `${k}="${el.attrs[k]}"`).join(" ");
    return attrKeys.length > 3 ? `${shown} …` : shown;
  }
  return `${el.children.length} child${el.children.length !== 1 ? "ren" : ""}`;
}
