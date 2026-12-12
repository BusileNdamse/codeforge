import { COMMANDS, type Command } from '@codeforge/runner';
import { reservedNames } from '@codeforge/lang';
const reserved = new Set<string>([
  ...reservedNames,
  ...COMMANDS.map((c) => c.name),
]);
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
  readonly slot?: string;
  readonly body: readonly Block[];
}
export type Sensor = Extract<Command, { kind: 'query' }>['name'];
export interface ConditionBlock {
  readonly id: string;
  readonly type: 'if' | 'while';
  readonly sensor: Sensor;
  readonly negated: boolean;
  readonly body: readonly Block[];
  readonly otherwise?: readonly Block[];
}
export interface CallBlock {
  readonly id: string;
  readonly type: 'call';
  readonly value?: number;
  readonly name: string;
}
export interface Definition {
  readonly slot?: string;
  readonly id: string;
  readonly name: string;
  readonly body: readonly Block[];
}
export type Block = CommandBlock | RepeatBlock | ConditionBlock | CallBlock;
export const isGroup = (block: Block): block is ConditionBlock | RepeatBlock =>
  block.type === 'repeat' || isCondition(block);
export function call(name: string, id: IdGenerator, value?: number): CallBlock {
  return {
    id: id(),
    type: 'call',
    name,
    ...(value !== undefined && { value }),
  };
}
export function isCondition(b: Block): b is ConditionBlock {
  return b.type === 'if' || b.type === 'while';
}
export function condition(
  type: 'if' | 'while',
  sensor: Sensor,
  id: IdGenerator,
  alternate = false,
): ConditionBlock {
  return {
    id: id(),
    type,
    sensor,
    negated: false,
    body: [],
    ...(alternate && { otherwise: [] }),
  };
}
// An else arm has its own insertion path but shares the condition's selection.
export const elsePath = (id: string) => id + ':else';
export function blockCount(doc: BlockDoc) {
  return entries(doc).reduce(
    (n, { block }) => n + (isCondition(block) && block.otherwise ? 2 : 1),
    0,
  );
}
export interface BlockDoc {
  readonly blocks: readonly Block[];
  readonly definitions?: readonly Definition[];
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
      if (isGroup(block)) visit(block.body, block.id, depth + 1);
      if (isCondition(block) && block.otherwise)
        visit(block.otherwise, elsePath(block.id), depth + 1);
    });
  }
  visit(doc.blocks, null, 0);
  for (const def of doc.definitions ?? []) visit(def.body, def.id, 0);
  return result;
}
export interface Options {
  maxBlocks?: number;
  unlockedCommands?: readonly string[];
}
export const messages = {
  name: 'Start with a letter. Use letters, numbers or underscores.',
  taken: 'That name already has a job. Pick another.',
  recursion: "A block can't use itself yet.",
  number: 'Choose a number from 1 to 9.',
  slot: 'Choose the number slot inside this block.',
  unknown: 'Choose a block from My blocks.',
  empty: 'Put some blocks inside this repeat.',
  limit: 'This program has too many blocks. Try a repeat!',
  depth: 'Put repeats inside each other up to three times.',
  conditionDepth: 'Blocks can nest up to three times.',
  times: 'Choose a repeat count from 1 to 20.',
  locked: "Choose a command from this world's blocks.",
  id: 'Give each block its own spot.',
  path: 'Choose a spot inside the program.',
};
export interface Problem {
  id: string;
  reason: keyof typeof messages;
}
export function nameIssue(name: string): 'name' | 'taken' | undefined {
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) return 'name';
  if (reserved.has(name)) return 'taken';
}
export function definitionDependsOn(
  doc: BlockDoc,
  name: string,
  target: string,
  seen = new Set<string>(),
): boolean {
  if (name === target) return true;
  if (seen.has(name)) return false;
  seen.add(name);
  const def = doc.definitions?.find((d) => d.name === name);
  return (
    !!def &&
    entries({ blocks: def.body }).some(
      ({ block }) =>
        block.type === 'call' &&
        definitionDependsOn(doc, block.name, target, seen),
    )
  );
}
export function validate(doc: BlockDoc, options: Options = {}): Problem[] {
  const list = entries(doc),
    seen = new Set<string>(),
    problems: Problem[] = [];
  const defined = new Set<string>();
  const repeatSlots = new Map<string, string>();
  for (const d of doc.definitions ?? []) {
    const invalid = nameIssue(d.name);
    if (invalid || defined.has(d.name))
      problems.push({ id: d.id, reason: invalid ?? 'taken' });
    defined.add(d.name);
    if (d.slot !== undefined) {
      const issue = nameIssue(d.slot);
      if (issue || doc.definitions?.some((other) => other.name === d.slot))
        problems.push({ id: d.id, reason: issue ?? 'taken' });
      for (const { block } of entries({ blocks: d.body }))
        repeatSlots.set(block.id, d.slot);
    }
    if (!d.body.length) problems.push({ id: d.id, reason: 'empty' });
    if (seen.has(d.id) || !d.id) problems.push({ id: d.id, reason: 'id' });
    seen.add(d.id);
    if (
      entries({ blocks: d.body }).some(
        ({ block }) =>
          block.type === 'call' && definitionDependsOn(doc, block.name, d.name),
      )
    )
      problems.push({ id: d.id, reason: 'recursion' });
  }
  const allowed = new Set(
    options.unlockedCommands ??
      COMMANDS.filter((c) => c.kind === 'action').map((c) => c.name),
  );
  if (options.maxBlocks !== undefined && blockCount(doc) > options.maxBlocks)
    problems.push({
      id: list[Math.min(options.maxBlocks, list.length - 1)]!.block.id,
      reason: 'limit',
    });
  for (const { block, depth } of list) {
    const { id } = block;
    if (!id || seen.has(id)) problems.push({ id, reason: 'id' });
    seen.add(id);
    if (block.type === 'call') {
      const definition = doc.definitions?.find((d) => d.name === block.name);
      if (!definition) problems.push({ id, reason: 'unknown' });
      else if (
        definition.slot ? !validNumber(block.value) : block.value !== undefined
      )
        problems.push({ id, reason: 'number' });
      continue;
    }
    if (isCondition(block)) {
      if (depth >= 3) problems.push({ id, reason: 'conditionDepth' });
      if (!block.body.length || block.otherwise?.length === 0)
        problems.push({ id, reason: 'empty' });
      if (options.unlockedCommands && !allowed.has(block.sensor))
        problems.push({ id, reason: 'locked' });
      continue;
    }
    if (block.type === 'repeat') {
      if (block.slot !== undefined && repeatSlots.get(id) !== block.slot)
        problems.push({ id, reason: 'slot' });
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
      if (isGroup(b)) {
        if (isCondition(b) && b.otherwise) {
          const otherwise = update(b.otherwise, elsePath(b.id));
          if (otherwise)
            return [
              ...blocks.slice(0, i),
              { ...b, otherwise },
              ...blocks.slice(i + 1),
            ];
        }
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
  if (blocks) return { ...doc, blocks };
  for (const def of doc.definitions ?? []) {
    const body = update(def.body, def.id);
    if (body)
      return {
        ...doc,
        definitions: doc.definitions!.map((d) =>
          d === def ? { ...d, body } : d,
        ),
      };
  }
  return null;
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
export function changeCondition(
  doc: BlockDoc,
  id: string,
  patch: Partial<
    Pick<ConditionBlock, 'sensor' | 'negated' | 'body' | 'otherwise'>
  >,
  options?: Options,
): Edit {
  const entry = locate(doc, id);
  if (!entry || !isCondition(entry.block)) return { doc, reason: 'path' };
  return checked(
    doc,
    splice(doc, entry, 1, { ...entry.block, ...patch }),
    options,
  );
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
function validNumber(n: number | undefined) {
  return n !== undefined && Number.isInteger(n) && n >= 1 && n <= 9;
}
export function addNumberSlot(doc: BlockDoc, id: string, slot: string): Edit {
  const def = doc.definitions?.find((d) => d.id === id);
  if (!def || def.slot) return { doc, reason: 'path' };
  function bind(blocks: readonly Block[]): Block[] {
    return blocks.map((b) => {
      if (b.type === 'call' && b.name === def?.name) return { ...b, value: 1 };
      if (!isGroup(b)) return b;
      return {
        ...b,
        body: bind(b.body),
        ...(isCondition(b) && b.otherwise && { otherwise: bind(b.otherwise) }),
      };
    });
  }
  return checked(doc, {
    blocks: bind(doc.blocks),
    definitions: doc.definitions!.map((d) => ({
      ...d,
      ...(d.id === id && { slot }),
      body: bind(d.body),
    })),
  });
}
export function setCallNumber(doc: BlockDoc, id: string, value: number): Edit {
  const e = locate(doc, id);
  if (e?.block.type !== 'call') return { doc, reason: 'path' };
  return checked(doc, splice(doc, e, 1, { ...e.block, value }));
}
export function setRepeatSlot(
  doc: BlockDoc,
  id: string,
  slot: string | undefined,
): Edit {
  const e = locate(doc, id);
  if (e?.block.type !== 'repeat') return { doc, reason: 'path' };
  const { slot: previous, ...repeatBlock } = e.block;
  if (previous === slot) return { doc };
  return checked(
    doc,
    splice(doc, e, 1, { ...repeatBlock, ...(slot && { slot }) }),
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
    return !isGroup(b)
      ? { ...b, id: nextId() }
      : {
          ...b,
          id: nextId(),
          body: b.body.map(copy),
          ...(isCondition(b) &&
            b.otherwise && { otherwise: b.otherwise.map(copy) }),
        };
  }
  return insertAt(
    doc,
    { ...entry, index: entry.index + 1 },
    copy(entry.block),
    options,
  );
}

export function unrolledSize(doc: BlockDoc): number {
  const sizes = new Map<string, number>();
  function size(blocks: readonly Block[], value?: number): number {
    return blocks.reduce((n, b) => {
      if (b.type === 'call') {
        const key = b.name + '(' + (b.value ?? '') + ')';
        if (!sizes.has(key)) {
          sizes.set(key, Infinity);
          sizes.set(
            key,
            size(
              doc.definitions?.find((d) => d.name === b.name)?.body ?? [],
              b.value,
            ),
          );
        }
        return n + sizes.get(key)!;
      }
      if (b.type === 'command') return n + 1;
      return (
        n +
        (b.type === 'repeat' ? (b.slot ? (value ?? 1) : b.times) : 1) *
          size(b.body, value) +
        (isCondition(b) && b.otherwise ? size(b.otherwise, value) : 0)
      );
    }, 0);
  }
  return size(doc.blocks);
}
