export type InspectKind = "element" | "attribute" | "text";

export interface InspectNode {
  key: string;
  path: string;
  kind: InspectKind;
  count?: number;
  preview?: string;
  children?: InspectNode[];
}
