import type { BlockDoc } from './model';
export interface History {
  past: readonly BlockDoc[];
  doc: BlockDoc;
  future: readonly BlockDoc[];
}
export function history(doc: BlockDoc): History {
  return { past: [], doc, future: [] };
}
export function record(h: History, doc: BlockDoc): History {
  return doc === h.doc
    ? h
    : { past: [...h.past.slice(-99), h.doc], doc, future: [] };
}
export function undo(h: History): History {
  const doc = h.past[h.past.length - 1];
  return doc
    ? { past: h.past.slice(0, -1), doc, future: [h.doc, ...h.future] }
    : h;
}
export function redo(h: History): History {
  const [doc, ...future] = h.future;
  return doc ? { past: [...h.past, h.doc], doc, future } : h;
}
