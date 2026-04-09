export type DiffNodeType = "element" | "value";

export interface FlatDiff {
  key: string;
  same: boolean;
  left: string | undefined;
  right: string | undefined;
  leftPresent: boolean;
  rightPresent: boolean;
}

export interface DiffNode {
  key: string;
  path: string;
  type: DiffNodeType;
  same: boolean;
  leftPresent: boolean;
  rightPresent: boolean;
  left?: string;
  right?: string;
  children?: DiffNode[];
  diffCount: number;
}
