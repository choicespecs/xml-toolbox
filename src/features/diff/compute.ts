import type { XMLElement } from "@/types";
import type { FlatDiff, DiffNode } from "@/features/diff";

// ---- Flatten ----

function flattenElement(
  el: XMLElement,
  path: string,
  out: Record<string, string>
): void {
  // Attributes
  for (const [k, v] of Object.entries(el.attrs)) {
    out[`${path}/@${k}`] = v;
  }
  // Text content
  if (el.text) {
    out[`${path}/#text`] = el.text;
  }
  // Child elements indexed by tag
  const tagCounts: Record<string, number> = {};
  for (const child of el.children) {
    const idx = tagCounts[child.tag] ?? 0;
    tagCounts[child.tag] = idx + 1;
    flattenElement(child, `${path}/${child.tag}[${idx}]`, out);
  }
}

export function computeDifferences(a: XMLElement, b: XMLElement): FlatDiff[] {
  const flatA: Record<string, string> = {};
  const flatB: Record<string, string> = {};
  flattenElement(a, a.tag, flatA);
  flattenElement(b, b.tag, flatB);

  const keys = new Set([...Object.keys(flatA), ...Object.keys(flatB)]);
  const diffs: FlatDiff[] = [];

  for (const k of keys) {
    const leftPresent = k in flatA;
    const rightPresent = k in flatB;
    const va = flatA[k];
    const vb = flatB[k];
    const same = leftPresent && rightPresent && va === vb;
    diffs.push({ key: k, same, left: va, right: vb, leftPresent, rightPresent });
  }

  diffs.sort(
    (x, y) => Number(x.same) - Number(y.same) || x.key.localeCompare(y.key)
  );
  return diffs;
}

// ---- Tree diff ----

function pathKey(path: string): string {
  // Extract last segment, stripping index suffix
  const last = path.split("/").pop() ?? path;
  return last.replace(/\[\d+\]$/, "") || path;
}

export function computeDiffTree(
  a: XMLElement | undefined,
  b: XMLElement | undefined,
  path = ""
): DiffNode {
  const leftPresent = a !== undefined;
  const rightPresent = b !== undefined;

  // Neither present (should not normally happen)
  if (!leftPresent && !rightPresent) {
    return {
      key: pathKey(path) || "(root)",
      path,
      type: "value",
      same: true,
      leftPresent: false,
      rightPresent: false,
      diffCount: 0,
    };
  }

  const children: DiffNode[] = [];

  // Compare attributes
  const allAttrKeys = new Set([
    ...Object.keys(a?.attrs ?? {}),
    ...Object.keys(b?.attrs ?? {}),
  ]);
  for (const k of Array.from(allAttrKeys).sort()) {
    const aVal = a?.attrs[k];
    const bVal = b?.attrs[k];
    const attrPath = path ? `${path}/@${k}` : `@${k}`;
    const same =
      aVal !== undefined && bVal !== undefined && aVal === bVal;
    children.push({
      key: `@${k}`,
      path: attrPath,
      type: "value",
      same,
      leftPresent: aVal !== undefined,
      rightPresent: bVal !== undefined,
      left: aVal,
      right: bVal,
      diffCount: same ? 0 : 1,
    });
  }

  // Compare text content
  const aText = a?.text ?? "";
  const bText = b?.text ?? "";
  if (aText || bText) {
    const textPath = path ? `${path}/#text` : "#text";
    const same = aText === bText;
    children.push({
      key: "#text",
      path: textPath,
      type: "value",
      same,
      leftPresent: !!aText,
      rightPresent: !!bText,
      left: aText || undefined,
      right: bText || undefined,
      diffCount: same ? 0 : 1,
    });
  }

  // Compare child elements grouped by tag+index
  const aByTag: Record<string, XMLElement[]> = {};
  const bByTag: Record<string, XMLElement[]> = {};
  for (const c of a?.children ?? []) {
    (aByTag[c.tag] = aByTag[c.tag] ?? []).push(c);
  }
  for (const c of b?.children ?? []) {
    (bByTag[c.tag] = bByTag[c.tag] ?? []).push(c);
  }

  const allTags = Array.from(
    new Set([...Object.keys(aByTag), ...Object.keys(bByTag)])
  ).sort();

  for (const tag of allTags) {
    const aTagChildren = aByTag[tag] ?? [];
    const bTagChildren = bByTag[tag] ?? [];
    const maxLen = Math.max(aTagChildren.length, bTagChildren.length);
    for (let i = 0; i < maxLen; i++) {
      const childPath = path ? `${path}/${tag}[${i}]` : `${tag}[${i}]`;
      children.push(
        computeDiffTree(aTagChildren[i], bTagChildren[i], childPath)
      );
    }
  }

  const same =
    leftPresent &&
    rightPresent &&
    children.every((c) => c.same);
  const diffCount = children.reduce((acc, c) => acc + c.diffCount, 0);

  return {
    key: path ? pathKey(path) : (a?.tag ?? b?.tag ?? "(root)"),
    path,
    type: "element",
    same,
    leftPresent,
    rightPresent,
    children,
    diffCount,
  };
}
