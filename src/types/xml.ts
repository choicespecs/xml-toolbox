// Normalized representation of an XML element (DOM-independent)
export interface XMLElement {
  tag: string;
  attrs: Record<string, string>;
  children: XMLElement[];
  text: string; // direct text/CDATA content, trimmed and concatenated
}
