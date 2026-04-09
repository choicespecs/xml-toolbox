import type { XMLElement } from "@/types";

export type KeyRow = {
  key: string;
  type: "string";
  value?: string;
};

export type ContainerKind = "element";

export type ContainerNode = {
  id: string;
  label: string;
  kind: ContainerKind;
  depth: number;
  rows: KeyRow[];
  childContainers: string[];
  meta?: { count?: number; note?: string };
};

export type ContainerEdge = {
  id: string;
  source: string;
  target: string;
  label?: string;
};

const ROOT_ID = "(root)";

function makeId(parent: string, childTag: string, idx: number): string {
  const segment = `${childTag}[${idx}]`;
  return parent === ROOT_ID ? segment : `${parent}/${segment}`;
}

function visitElement(
  el: XMLElement,
  path: string,
  depth: number,
  label: string,
  nodes: ContainerNode[],
  edges: ContainerEdge[]
): void {
  const node: ContainerNode = {
    id: path,
    label,
    kind: "element",
    depth,
    rows: [],
    childContainers: [],
    meta: { count: el.children.length },
  };

  // Attributes as rows
  for (const [k, v] of Object.entries(el.attrs)) {
    node.rows.push({ key: `@${k}`, type: "string", value: v });
  }

  // Text content as a row
  if (el.text) {
    const preview = el.text.length > 40 ? el.text.slice(0, 37) + "..." : el.text;
    node.rows.push({ key: "#text", type: "string", value: preview });
  }

  // Child elements become linked container nodes
  const tagCounts: Record<string, number> = {};
  for (const child of el.children) {
    const idx = tagCounts[child.tag] ?? 0;
    tagCounts[child.tag] = idx + 1;
    const childPath = makeId(path, child.tag, idx);
    const childLabel = el.children.filter((c) => c.tag === child.tag).length > 1
      ? `${child.tag}[${idx}]`
      : child.tag;
    visitElement(child, childPath, depth + 1, childLabel, nodes, edges);
    node.childContainers.push(childPath);
    edges.push({
      id: `${path}->${childPath}`,
      source: path,
      target: childPath,
      label: child.tag,
    });
  }

  nodes.push(node);
}

export function buildContainerGraph(
  el: XMLElement
): { nodes: ContainerNode[]; edges: ContainerEdge[] } {
  const nodes: ContainerNode[] = [];
  const edges: ContainerEdge[] = [];
  visitElement(el, ROOT_ID, 0, el.tag, nodes, edges);
  return { nodes, edges };
}
