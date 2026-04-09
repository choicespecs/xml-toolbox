import type { XMLElement } from "@/types";
import type { InspectNode } from "@/features/analyze";

export function buildInspectTree(el: XMLElement, path = ""): InspectNode {
  const children: InspectNode[] = [];

  // Attributes as leaf children
  for (const [k, v] of Object.entries(el.attrs)) {
    const attrPath = path ? `${path}/@${k}` : `@${k}`;
    children.push({
      key: `@${k}`,
      path: attrPath,
      kind: "attribute",
      preview: v,
    });
  }

  // Text content as a leaf child
  if (el.text) {
    const textPath = path ? `${path}/#text` : "#text";
    children.push({
      key: "#text",
      path: textPath,
      kind: "text",
      preview: el.text.length > 60 ? el.text.slice(0, 57) + "..." : el.text,
    });
  }

  // Child elements
  const tagCounts: Record<string, number> = {};
  for (const child of el.children) {
    const idx = tagCounts[child.tag] ?? 0;
    const childPath = path ? `${path}/${child.tag}[${idx}]` : `${child.tag}[${idx}]`;
    tagCounts[child.tag] = idx + 1;
    children.push(buildInspectTree(child, childPath));
  }

  const totalCount =
    Object.keys(el.attrs).length +
    el.children.length +
    (el.text ? 1 : 0);

  return {
    key: path ? (path.split("/").pop()?.replace(/\[\d+\]$/, "") ?? el.tag) : el.tag,
    path,
    kind: "element",
    count: totalCount,
    preview: el.text || undefined,
    children,
  };
}
