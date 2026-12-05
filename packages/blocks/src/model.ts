import { COMMANDS, type Command } from '@codeforge/runner';
export type ActionName = Extract<Command, { kind: 'action' }>['name'];
export interface CommandBlock {
  readonly id: string;
  readonly type: 'command';
  readonly name: ActionName;
}
export interface RepeatBlock {
  readonly id: string;
  readonly type: 'repeat';
  readonly times: number;
  readonly body: readonly Block[];
}
export type Block = CommandBlock | RepeatBlock;
export interface BlockDoc {
  readonly blocks: readonly Block[];
}
export type IdGenerator = () => string;
export function command(name: ActionName, id: IdGenerator): CommandBlock {
  return { id: id(), type: 'command', name };
}
export function repeat(
  times: number,
  id: IdGenerator,
  body: readonly Block[] = [],
): RepeatBlock {
  return { id: id(), type: 'repeat', times, body };
}
export interface Path {
  readonly parent: string | null;
  readonly index: number;
}
export interface Entry extends Path {
  readonly block: Block;
  readonly depth: number;
}
export function entries(doc: BlockDoc): Entry[] {
  const result: Entry[] = [];
  function visit(
    blocks: readonly Block[],
    parent: string | null,
    depth: number,
  ) {
    blocks.forEach((block, index) => {
      result.push({ block, parent, index, depth });
      if (block.type === 'repeat') visit(block.body, block.id, depth + 1);
    });
  }
  visit(doc.blocks, null, 0);
  return result;
}
export interface Options {
  maxBlocks?: number;
  unlockedCommands?: readonly string[];
}
export const messages = {
  empty: 'Put some blocks inside this repeat.',
  limit: 'This program has too many blocks. Try a repeat!',
  depth: 'Put repeats inside each other up to three times.',
  times: 'Choose a repeat count from 1 to 20.',
  locked: "Choose a command from this world's blocks.",
  id: 'Give each block its own spot.',
  path: 'Choose a spot inside the program.',
};
export interface Problem {
  id: string;
  reason: keyof typeof messages;
}
export function validate(doc: BlockDoc, options: Options = {}): Problem[] {
  const list = entries(doc),
    seen = new Set<string>(),
    problems: Problem[] = [];
  const allowed = new Set(
    options.unlockedCommands ??
      COMMANDS.filter((c) => c.kind === 'action').map((c) => c.name),
  );
  for (const [i, { block, depth }] of list.entries()) {
    const { id } = block;
    if (!id || seen.has(id)) problems.push({ id, reason: 'id' });
    seen.add(id);
    if (i === options.maxBlocks) problems.push({ id, reason: 'limit' });
    if (block.type === 'repeat') {
      if (depth >= 3) problems.push({ id, reason: 'depth' });
      if (!Number.isInteger(block.times) || block.times < 1 || block.times > 20)
        problems.push({ id, reason: 'times' });
      if (!block.body.length) problems.push({ id, reason: 'empty' });
    } else if (!allowed.has(block.name))
      problems.push({ id, reason: 'locked' });
  }
  return problems;
}
export type Edit = { doc: BlockDoc; reason?: keyof typeof messages };
// A path addresses a gap in the original list, before removal during a move.
function splice(
  doc: BlockDoc,
  path: Path,
  count: number,
  ...parts: Block[]
): BlockDoc | null {
  function update(
    blocks: readonly Block[],
    parent: string | null,
  ): readonly Block[] | null {
    if (parent === path.parent) {
      if (
        !Number.isInteger(path.index) ||
        path.index < 0 ||
        path.index + count > blocks.length
      )
        return null;
      return [
        ...blocks.slice(0, path.index),
        ...parts,
        ...blocks.slice(path.index + count),
      ];
    }
    for (const [i, b] of blocks.entries())
      if (b.type === 'repeat') {
        const body = update(b.body, b.id);
        if (body)
          return [
            ...blocks.slice(0, i),
            { ...b, body },
            ...blocks.slice(i + 1),
          ];
      }
    return null;
  }
  const blocks = update(doc.blocks, null);
  return blocks ? { blocks } : null;
}
function checked(
  doc: BlockDoc,
  next: BlockDoc | null,
  options?: Options,
): Edit {
  if (!next) return { doc, reason: 'path' };
  const issue = validate(next, options).find((p) => p.reason !== 'empty');
  return issue ? { doc, reason: issue.reason } : { doc: next };
}
function locate(doc: BlockDoc, id: string) {
  return entries(doc).find((e) => e.block.id === id);
}
export function insertAt(
  doc: BlockDoc,
  path: Path,
  block: Block,
  options?: Options,
): Edit {
  return checked(doc, splice(doc, path, 0, block), options);
}
export function swapBlock(
  doc: BlockDoc,
  id: string,
  kind: ActionName | 'repeat',
  options?: Options,
): Edit {
  const entry = locate(doc, id);
  if (!entry) return { doc, reason: 'path' };
  const block =
    kind === 'repeat'
      ? entry.block.type === 'repeat'
        ? entry.block
        : repeat(3, () => id)
      : command(kind, () => id);
  return checked(doc, splice(doc, entry, 1, block), options);
}
export function remove(doc: BlockDoc, id: string): Edit {
  const entry = locate(doc, id);
  return entry ? { doc: splice(doc, entry, 1)! } : { doc, reason: 'path' };
}
export function move(
  doc: BlockDoc,
  id: string,
  path: Path,
  options?: Options,
): Edit {
  const entry = locate(doc, id);
  if (!entry) return { doc, reason: 'path' };
  const index =
    entry.parent === path.parent && entry.index < path.index
      ? path.index - 1
      : path.index;
  if (entry.parent === path.parent && index === entry.index) return { doc };
  const shortened = splice(doc, entry, 1)!;
  return checked(
    doc,
    splice(shortened, { ...path, index }, 0, entry.block),
    options,
  );
}
export function setTimes(doc: BlockDoc, id: string, times: number): Edit {
  const entry = locate(doc, id);
  if (entry?.block.type !== 'repeat') return { doc, reason: 'path' };
  if (entry.block.times === times) return { doc };
  return checked(doc, splice(doc, entry, 1, { ...entry.block, times }));
}
export function duplicate(
  doc: BlockDoc,
  id: string,
  nextId: IdGenerator,
  options?: Options,
): Edit {
  const entry = locate(doc, id);
  if (!entry) return { doc, reason: 'path' };
  function copy(b: Block): Block {
    return b.type === 'command'
      ? command(b.name, nextId)
      : { ...b, id: nextId(), body: b.body.map(copy) };
  }
  return insertAt(
    doc,
    { ...entry, index: entry.index + 1 },
    copy(entry.block),
    options,
  );
}

export function unrolledSize(doc: BlockDoc): number {
  return doc.blocks.reduce(
    (sum, b) =>
      sum +
      (b.type === 'command' ? 1 : b.times * unrolledSize({ blocks: b.body })),
    0,
  );
}
