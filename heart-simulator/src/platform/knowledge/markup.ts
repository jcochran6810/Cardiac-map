import type { InlineReference } from './types';

/** A piece of text: plain words, or a typed link to a canonical id */
export type Segment = { text: string; ref?: InlineReference };

const LINK_SRC = /\[\[([a-z0-9][a-z0-9.-]*)(?:#([a-z0-9-]+))?(?:\|([^\]|]+))?\]\]/;

/**
 * Split text written with typed inline links — [[id]], [[id|label]], [[id#anchor|label]] — into segments.
 * `titleOf` supplies the label of a bare [[id]]. Anything that is not a well-formed link stays plain text
 * (there is no HTML and nothing is evaluated).
 */
export function parseMarkup(text: string, titleOf: (id: string) => string | undefined = () => undefined): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  const re = new RegExp(LINK_SRC.source, 'g');
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const at = m.index;
    if (at > last) out.push({ text: text.slice(last, at) });
    const [, targetId, anchor, label] = m;
    const shown = label?.trim() || titleOf(targetId) || targetId;
    out.push({ text: shown, ref: { targetId, anchor, label: shown } });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Every link written in a text */
export function refsIn(text: string): InlineReference[] {
  return parseMarkup(text).flatMap((s) => (s.ref ? [s.ref] : []));
}

/** The text as a reader sees it, without link syntax */
export function plainText(text: string, titleOf?: (id: string) => string | undefined): string {
  return parseMarkup(text, titleOf).map((s) => s.text).join('');
}

/** Malformed link syntax left in a text (an unclosed [[, an empty id …): authoring errors */
export function markupErrors(text: string): string[] {
  const stripped = text.replace(new RegExp(LINK_SRC.source, 'g'), '');
  return stripped.includes('[[') || stripped.includes(']]') ? [`malformed link in "${text.slice(0, 60)}…"`] : [];
}
