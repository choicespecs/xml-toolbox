# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start local dev server
npm run build     # type-check + production build (dist/)
npm run preview   # preview production build locally
```

There are no tests. Lint is checked implicitly by `tsc -b` in the build step; run it standalone with:

```bash
npx tsc -p tsconfig.app.json --noEmit
```

## Architecture

React 19 + TypeScript SPA — no router, no global state library. All state lives in the master hook `src/features/app/useXmlToolboxApp.tsx`, which is consumed directly by `App.tsx`.

### Data model

XML is parsed via `DOMParser` into a plain `XMLElement` tree (`src/types/xml.ts`):

```ts
interface XMLElement { tag: string; attrs: Record<string,string>; children: XMLElement[]; text: string }
```

`src/lib/xml.ts` owns all XML utilities: `parseXMLSafe`, `formatXMLText` (prettify/minify), `renderXMLVal`, `previewXMLElement`.

### Feature modules (`src/features/`)

Each feature is pure computation with no React dependencies:

| Module | Purpose |
|--------|---------|
| `diff/compute.ts` | Flattens XML to `tag/child[0]/@attr` paths for list diff; builds recursive `DiffNode` tree for tree diff |
| `analyze/inspect.ts` | Converts `XMLElement` → `InspectNode` tree (elements, attributes as `@name`, text as `#text`) |
| `visualize/buildContainerGraph.ts` | Converts `XMLElement` → `ContainerNode[]` + `ContainerEdge[]` for ReactFlow rendering |

### Right-pane routing

`RightPane.tsx` conditionally renders one of four panels based on boolean flags passed down from the master hook. Panels are mutually exclusive — enabling one disables the others.

### Editor

`XmlEditor.tsx` wraps CodeMirror 6 with `@codemirror/lang-xml`. There is no XML linter wired up (unlike the json-toolbox which uses `jsonParseLinter`).

### Visualizer

`VisualizerPanel.tsx` runs ELK (elkjs) async inside a `useEffect` to compute node positions, then hands the result to ReactFlow. The custom node type is `ContainerNode.tsx` — registered as `nodeTypes = { container: ContainerNode }`.

### UI primitives

`src/components/ui/` contains shadcn/ui components (Radix UI wrappers + Tailwind). Do not hand-edit these; re-generate via `npx shadcn@latest add <component>` if updates are needed.
