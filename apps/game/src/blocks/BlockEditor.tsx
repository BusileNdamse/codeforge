import actionCopy from '../i18n/english/Screens.json';
import play from '../i18n/english/Play.json';
import grove from '../i18n/english/Grove.json';
import { conditionLabel, conditionCode, sensorIcons } from './conditions';
import {
  condition,
  changeCondition,
  isCondition,
  elsePath,
  blockCount,
} from '@codeforge/blocks';
import goalText from '../i18n/english/Goals.json';
import englishCopy from '../i18n/english/BlockEditor.json';
import { presentation, display, message } from '../i18n/messages';
import { PointHand } from '../story/PointHand';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { COMMANDS } from '@codeforge/runner';
import {
  command,
  repeat,
  duplicate,
  entries,
  insertAt,
  swapBlock,
  move,
  remove,
  setTimes,
  undo,
  redo,
  record,
  messages,
  type Block,
  type Edit,
  type Entry,
  type History,
  type IdGenerator,
  type Options,
  type Path,
  type Problem,
} from '@codeforge/blocks';
import { BlockIcon } from './BlockIcon';
import './blocks.css';
const actions = COMMANDS.filter((c) => c.kind === 'action');
const label = (b: Block) =>
  b.type === 'repeat'
    ? message(englishCopy.repeatTimesTimes, { times: b.times })
    : isCondition(b)
      ? conditionLabel(b)
      : message(b.name.replace(/_/g, ' '));
type Destination = Path | 'trash';
import type { LevelDefinition } from '@codeforge/content';
import { sound } from '../audio/audio';
const tileWords = {
  move: play.move,
  turn_left: play.left,
  turn_right: play.right,
  pick_up: play.grab,
  drop: play.drop,
  wave: play.hello,
};
interface Props {
  closePython?: (() => void) | undefined;
  completedIds?: ReadonlySet<string | undefined>;
  extendPlan?: (() => void) | undefined;
  addedIds?: ReadonlySet<string> | undefined;
  planAction?: React.ReactNode;
  python?: ReturnType<typeof import('@codeforge/blocks').toSource> | undefined;
  mission?: LevelDefinition | undefined;
  running?: boolean;
  demonstrating?: boolean;
  guidePalette?: boolean;
  previewTurn?: (turn: string | undefined) => void;
  counters?: ReadonlyMap<string | undefined, string>;
  allowRepeat: boolean;
  ghost: readonly Block[];
  hintPanel?: React.ReactNode;
  h: History;
  commit: (h: History) => void;
  nextId: IdGenerator;
  options: Options;
  problems: readonly Problem[];
  active: string | undefined;
  failure: string | undefined;
}
export const BlockEditor = memo(function BlockEditor({
  completedIds,
  closePython,
  extendPlan,
  addedIds,
  counters,
  running,
  allowRepeat,
  python,
  mission,
  planAction,
  guidePalette,
  demonstrating,
  previewTurn,
  ghost,
  hintPanel,
  h,
  commit,
  nextId,
  options,
  problems,
  active,
  failure,
}: Props) {
  const [more, setMore] = useState(false);
  function preview(target: EventTarget | null) {
    previewTurn?.(
      target instanceof Element
        ? target.closest<HTMLElement>('[data-turn]')?.dataset.turn
        : undefined,
    );
  }
  const pythonLines = useMemo(
    () => python?.source.trimEnd().split('\n'),
    [python],
  );
  const { doc } = h;
  const list = useMemo(() => entries(doc), [doc]);
  const byId = useMemo(() => new Map(list.map((e) => [e.block.id, e])), [list]);
  const [selection, select] = useState<string | null>(null),
    selected = selection === null ? undefined : byId.get(selection);
  const [insertion, setInsertion] = useState<Path>();
  const cursor: Path =
    insertion ??
    (selected
      ? selected.block.type !== 'command' && !selected.block.body.length
        ? { parent: selected.block.id, index: 0 }
        : { parent: selected.parent, index: selected.index + 1 }
      : { parent: null, index: doc.blocks.length });
  let branch = selected;
  while (branch && !isCondition(branch.block))
    branch = branch.parent
      ? byId.get(branch.parent.replace(/:else$/, ''))
      : undefined;
  const branchBlock =
    branch && isCondition(branch.block) ? branch.block : undefined;
  const swapPanel = useRef<HTMLElement>(null);
  const [swapId, setSwapId] = useState<string>();
  const swapping =
    swapId === selection && swapId ? byId.get(swapId) : undefined;
  function chooseBlock(id: string) {
    setInsertion(undefined);
    select(id);
    focus(id);
    setMore(true);
    if (
      mission?.starterSource ||
      (byId.get(id) && isCondition(byId.get(id)!.block))
    )
      setSwapId(id);
  }
  const [notice, setNotice] = useState('');
  const [drag, setDrag] = useState<string | null>(null),
    [over, setOver] = useState<Destination | null>(null);
  const [dragOrigin, setDragOrigin] = useState<Path>(cursor);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const tree = useRef<HTMLDivElement>(null),
    pendingFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (active && matchMedia('(max-width: 740px)').matches)
      tree.current
        ?.querySelector('[aria-current="step"]')
        ?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  function focus(id: string) {
    const node = Array.from(
      tree.current?.querySelectorAll<HTMLElement>('[role=treeitem]') ?? [],
    ).find((e) => e.dataset.id === id);
    node?.focus();
  }
  useLayoutEffect(() => {
    if (pendingFocus.current) {
      focus(pendingFocus.current);
      pendingFocus.current = null;
    }
  }, [doc]);
  const update = useCallback(
    (next: History) => {
      setNotice('');
      setInsertion(undefined);
      commit(next);
    },
    [commit],
  );
  useEffect(() => {
    const shortcut = (e: globalThis.KeyboardEvent) => {
      if (
        (mission && !mission.ui.controls.includes('undo')) ||
        !(e.ctrlKey || e.metaKey) ||
        e.key.toLowerCase() !== 'z' ||
        (e.target instanceof HTMLElement &&
          e.target.closest('textarea:not([readonly]),input'))
      )
        return;
      e.preventDefault();
      update(e.shiftKey ? redo(h) : undo(h));
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [h, update, mission]);
  function apply(edit: Edit, id?: string, focusAfter = false) {
    if (edit.reason) {
      setNotice(
        edit.reason === 'limit' && extendPlan
          ? goalText.room
          : edit.reason === 'limit' && !allowRepeat
            ? englishCopy.yourProgramIsFullRemoveABlockToAddAnother
            : messages[edit.reason],
      );
      return;
    }
    setInsertion(undefined);
    if (id !== undefined) {
      select(id);
      if (focusAfter) pendingFocus.current = id;
    }
    update(record(h, edit.doc));
  }
  function add(b: Block) {
    setMore(false);
    setSwapId(undefined);
    apply(insertAt(doc, cursor, b, options), b.id);
  }
  function discard(e: Entry, focusAfter = false) {
    const result = remove(doc, e.block.id);
    const remaining = entries(result.doc);
    const next =
      remaining[Math.min(list.indexOf(e), remaining.length - 1)]?.block.id;
    apply(result, next ?? '', focusAfter);
    if (focusAfter && !next) tree.current?.focus();
  }
  function shift(e: Entry, by: number) {
    apply(
      move(
        doc,
        e.block.id,
        { parent: e.parent, index: e.index + (by < 0 ? -1 : 2) },
        options,
      ),
      e.block.id,
      true,
    );
  }
  function dropAt(id: string, dest: Destination | null) {
    const e = byId.get(id);
    if (dest === 'trash' && e) discard(e);
    else if (dest && dest !== 'trash')
      apply(move(doc, id, dest, options), id, true);
    setDrag(null);
    setOver(null);
  }
  const hit = useCallback(
    (x: number, y: number): Destination | null => {
      const target = document.elementFromPoint(x, y);
      if (target?.closest('[data-trash]')) return 'trash';
      const node = target?.closest<HTMLElement>(
        '[data-drop-index], [data-row]',
      );
      if (!node) return null;
      if (node.dataset.dropIndex !== undefined)
        return {
          parent: node.dataset.parent || null,
          index: Number(node.dataset.dropIndex),
        };
      const e = byId.get(node.dataset.row!)!;
      const rect = node.getBoundingClientRect(),
        part = (y - rect.top) / rect.height;
      if (e.block.type !== 'command' && part >= 0.3 && part <= 0.7)
        return { parent: e.block.id, index: e.block.body.length };
      return { parent: e.parent, index: e.index + Number(part >= 0.5) };
    },
    [byId],
  );
  useEffect(() => {
    if (!drag) return;
    const phone = matchMedia('(max-width: 740px)').matches;
    const scroller = phone
      ? tree.current?.closest<HTMLElement>('.program-scroll')
      : document.scrollingElement;
    if (!scroller) return;
    let raf = 0,
      previous = performance.now();
    function scroll(now: number) {
      const point = pointer.current;
      if (point && scroller) {
        const box = phone
          ? scroller.getBoundingClientRect()
          : { top: 0, bottom: innerHeight };
        const distance =
          point.y < box.top + 48
            ? point.y - box.top - 48
            : Math.max(0, point.y - box.bottom + 48);
        const old = scroller.scrollTop;
        scroller.scrollTop +=
          (Math.max(-48, Math.min(48, distance)) *
            Math.min(now - previous, 32)) /
          80;
        if (scroller.scrollTop !== old) setOver(hit(point.x, point.y));
      }
      previous = now;
      raf = requestAnimationFrame(scroll);
    }
    raf = requestAnimationFrame(scroll);
    return () => {
      cancelAnimationFrame(raf);
      pointer.current = null;
    };
  }, [drag, hit]);
  function pointerDown(e: PointerEvent<HTMLButtonElement>, id: string) {
    if (e.button !== 0) return;
    pointerStart.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragOrigin(cursor);
    select(id);
    setDrag(id);
    setOver(null);
  }
  function key(e: KeyboardEvent, entry: Entry) {
    const id = entry.block.id,
      idx = list.indexOf(entry);
    if (drag && ['Enter', ' ', 'Escape'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      dropAt(drag, e.key === 'Escape' ? null : over);
      return;
    }
    if (
      e.target instanceof HTMLElement &&
      e.target.closest('button') &&
      (e.key === 'Enter' || e.key === ' ')
    )
      return;
    if (
      drag &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {
      e.preventDefault();
      e.stopPropagation();
      const gap = over && over !== 'trash' ? over : entry;
      const peers = list.filter(
        (n) => n.parent === gap.parent && n.block.id !== drag,
      );
      const ownList = gap.parent === entry.parent;
      const pos = gap.index - Number(ownList && gap.index > entry.index);
      let dest: Path = gap;
      if (e.key === 'ArrowLeft' && gap.parent) {
        const container = byId.get(gap.parent.replace(/:else$/, ''))!;
        dest = { parent: container.parent, index: container.index + 1 };
      } else if (e.key === 'ArrowRight') {
        const before = peers[pos - 1]?.block;
        if (before && before.type !== 'command')
          dest = { parent: before.id, index: before.body.length };
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        const target = Math.max(
          0,
          Math.min(peers.length, pos + (e.key === 'ArrowUp' ? -1 : 1)),
        );
        dest = {
          parent: gap.parent,
          index: target + Number(ownList && target > entry.index),
        };
      }
      setOver(dest);
      setNotice(
        message(englishCopy.dropValueAtPositionValue2, {
          value: dest.parent
            ? message(englishCopy.insideBlock, {
                block: label(
                  byId.get(dest.parent.replace(/:else$/, ''))!.block,
                ),
              })
            : message(englishCopy.inTheProgram),
          value2:
            dest.index +
            1 -
            Number(dest.parent === entry.parent && dest.index > entry.index),
        }),
      );
      return;
    }
    let next: Entry | undefined;
    switch (e.key) {
      case 'Delete':
      case 'Backspace':
        discard(entry, true);
        break;
      case 'ArrowUp':
      case 'ArrowDown': {
        const dir = e.key === 'ArrowUp' ? -1 : 1;
        const target = list[idx + dir];
        if (e.altKey) shift(entry, dir);
        else next = target;
        break;
      }
      case 'ArrowLeft':
        next = list.find((n) => n.block.id === entry.parent);
        break;
      case 'ArrowRight':
        next = list.find((n) => n.parent === id);
        break;
      case 'Home':
        next = list[0];
        break;
      case 'End':
        next = list[list.length - 1];
        break;
      case 'Enter':
        chooseBlock(id);
        if (mission?.starterSource)
          requestAnimationFrame(() =>
            swapPanel.current?.querySelector('button')?.focus(),
          );
        break;
      case ' ':
        select(id);
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (next) {
      select(next.block.id);
      focus(next.block.id);
    }
  }
  function closePickerOnEscape(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape' && swapping) {
      setSwapId(undefined);
      focus(swapping.block.id);
    }
  }
  const renderGap = (parent: string | null, index: number) => {
    if (mission && !drag && list.length) return null;
    // Keep the list geometry fixed while a pointer is choosing a destination.
    const origin = drag ? dragOrigin : cursor;
    const path = drag && over && over !== 'trash' ? over : origin;
    const original = origin.parent === parent && origin.index === index;
    const visible = path.parent === parent && path.index === index;
    if (!visible && !original) return null;
    return (
      <div className={!original ? 'gap-preview' : undefined}>
        <div
          className={'drop-gap' + (visible ? '' : ' gap-spacer')}
          role={list.length ? 'presentation' : 'treeitem'}
          aria-disabled={list.length ? undefined : true}
          aria-label={
            list.length
              ? undefined
              : message(
                  englishCopy.dropHereEmptyProgramChooseAPaletteBlockToStart,
                )
          }
          data-parent={parent ?? ''}
          data-drop-index={index}
        >
          <span className={mission && !drag ? 'sr-only' : undefined}>
            {message(englishCopy.dropHere)}
          </span>
        </div>
      </div>
    );
  };
  function children(
    blocks: readonly Block[],
    parent: string | null,
    context: string,
  ): React.ReactNode {
    return (
      <>
        {blocks.map((b, i) => {
          const e = byId.get(b.id)!,
            current = b.id === active,
            chosen = selected?.block.id === b.id;
          const counter = counters?.get(b.id);
          const codeCaption =
            b.type === 'repeat'
              ? 'for i in range(' + b.times + '):'
              : isCondition(b)
                ? conditionCode(b)
                : b.name + '()';
          const visibleLabel =
            b.type === 'repeat'
              ? message(englishCopy.repeat)
              : message(label(b));
          const translated = presentation().locale !== 'en';
          const caption =
            translated && !python
              ? visibleLabel + ' ' + codeCaption
              : visibleLabel;
          const description =
            b.type === 'repeat' && counter
              ? caption + ' ' + counter + ' ' + b.times
              : translated
                ? caption
                : label(b);
          const spoken = message(englishCopy.rowPosition, {
            block: description,
            index: i + 1,
            total: blocks.length,
            context,
          });
          const problem = problems.find((p) => p.id === b.id);
          return (
            <Fragment key={b.id}>
              {renderGap(parent, i)}
              <div
                role="none"
                className={
                  'block-node ' +
                  b.type +
                  (chosen ? ' chosen' : '') +
                  (chosen && more ? ' editing-block' : '') +
                  (current ? ' executing' : '') +
                  (current && failure ? ' failed' : '')
                }
                onKeyDown={(event) => key(event, e)}
              >
                <div
                  className="block-row"
                  data-added={addedIds?.has(b.id) || undefined}
                  style={{ '--block-depth': e.depth } as React.CSSProperties}
                  data-row={b.id}
                  data-kind={b.type === 'command' ? b.name : b.type}
                  data-done={completedIds?.has(b.id)}
                  role="treeitem"
                  data-turn={
                    b.type === 'command' && b.name.startsWith('turn_')
                      ? b.name
                      : undefined
                  }
                  data-id={b.id}
                  aria-labelledby={
                    python && !mission
                      ? undefined
                      : [
                          'position',
                          'caption',
                          ...(counter ? ['counter'] : []),
                          ...(b.type === 'repeat'
                            ? ['decrease', 'times', 'increase']
                            : []),
                          ...(!mission || (chosen && more)
                            ? ['drag-label']
                            : []),
                        ]
                          .map((part) => part + '-' + b.id)
                          .join(' ')
                  }
                  aria-expanded={b.type !== 'command' ? true : undefined}
                  aria-selected={chosen}
                  aria-current={current ? 'step' : undefined}
                  tabIndex={chosen || (!selected && list[0] === e) ? 0 : -1}
                  aria-owns={b.type !== 'command' ? 'group-' + b.id : undefined}
                  aria-describedby={
                    problem || (current && failure) ? 'note-' + b.id : undefined
                  }
                  onFocus={(event) => {
                    if (event.target === event.currentTarget) {
                      select(b.id);
                      if (mission) setMore(true);
                    }
                  }}
                >
                  <span id={'position-' + b.id} className="sr-only">
                    {spoken}{' '}
                  </span>
                  <button
                    aria-label={message(englishCopy.selectValue, {
                      value: translated ? caption : label(b),
                    })}
                    className="block-name"
                    onClick={() => {
                      chooseBlock(b.id);
                    }}
                  >
                    <span aria-hidden="true">
                      <BlockIcon
                        name={
                          current && !mission
                            ? 'executing'
                            : b.type === 'repeat'
                              ? 'repeat'
                              : isCondition(b)
                                ? sensorIcons[b.sensor]
                                : b.name
                        }
                      />
                    </span>{' '}
                    <span id={'caption-' + b.id}>
                      {' '}
                      {visibleLabel}{' '}
                      {!python && translated && (
                        <code className="command-caption"> {codeCaption}</code>
                      )}
                    </span>
                  </button>
                  {counters?.has(b.id) && (
                    <>
                      {' '}
                      <strong id={'counter-' + b.id} className="loop-counter">
                        {counter}
                      </strong>
                    </>
                  )}
                  {python && !mission && pythonLines && (
                    <button
                      className="python-line"
                      aria-pressed={current || chosen}
                      onClick={() => {
                        chooseBlock(b.id);
                      }}
                    >
                      <small>{python.map.byId.get(b.id)}</small>
                      <code>
                        {pythonLines[(python.map.byId.get(b.id) ?? 1) - 1]}
                      </code>
                    </button>
                  )}

                  {b.type === 'repeat' && (
                    <div
                      className="stepper"
                      id={'count-' + b.id}
                      role="group"
                      aria-label={message(englishCopy.repeatCount)}
                    >
                      <button
                        aria-label={message(englishCopy.decreaseRepeatCount)}
                        disabled={b.times <= 1}
                        onClick={() =>
                          apply(setTimes(doc, b.id, b.times - 1), b.id)
                        }
                      >
                        <BlockIcon name="minus" />
                        <small id={'decrease-' + b.id}>
                          {' '}
                          {message(actionCopy.less)}{' '}
                        </small>
                      </button>
                      <span id={'times-' + b.id}>
                        {' '}
                        {mission ? '×' : ''}
                        {b.times}{' '}
                      </span>
                      {mission?.id === 'can-01' &&
                        b.body.length > 0 &&
                        b.times < 6 && <PointHand />}
                      <button
                        aria-label={message(englishCopy.increaseRepeatCount)}
                        disabled={b.times >= 20}
                        onClick={() =>
                          apply(setTimes(doc, b.id, b.times + 1), b.id)
                        }
                      >
                        <BlockIcon name="plus" />
                        <small id={'increase-' + b.id}>
                          {' '}
                          {message(actionCopy.moreRepeats)}{' '}
                        </small>
                      </button>
                    </div>
                  )}
                  <button
                    id={'handle-' + b.id}
                    className="handle"
                    aria-label={message(englishCopy.dragValue, {
                      value: label(b),
                    })}
                    aria-pressed={drag === b.id}
                    onPointerDown={(ev) => pointerDown(ev, b.id)}
                    onPointerMove={(ev) => {
                      if (
                        drag === b.id &&
                        ev.currentTarget.hasPointerCapture(ev.pointerId)
                      ) {
                        pointer.current = { x: ev.clientX, y: ev.clientY };
                        setOver(hit(ev.clientX, ev.clientY));
                      }
                    }}
                    onPointerUp={(ev) => {
                      if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
                        ev.currentTarget.releasePointerCapture(ev.pointerId);
                        const origin = pointerStart.current;
                        pointerStart.current = null;
                        const moved =
                          origin &&
                          Math.hypot(
                            ev.clientX - origin.x,
                            ev.clientY - origin.y,
                          ) > 5;
                        dropAt(
                          b.id,
                          moved ? hit(ev.clientX, ev.clientY) : null,
                        );
                      }
                    }}
                    onPointerCancel={() => {
                      setDrag(null);
                      setOver(null);
                    }}
                    onClick={(ev) => {
                      if (ev.detail === 0) {
                        select(b.id);
                        setDragOrigin(cursor);
                        setDrag(b.id);
                        setOver({ parent, index: i });
                        setNotice(
                          englishCopy.useArrowKeysToMovePressEnterToDrop,
                        );
                      }
                    }}
                  >
                    <BlockIcon name="handle" />
                    <small id={'drag-label-' + b.id}>
                      {' '}
                      {message(actionCopy.drag)}{' '}
                    </small>
                  </button>
                </div>
                {b.type !== 'command' && (
                  <div
                    role="group"
                    id={'group-' + b.id}
                    className="repeat-body"
                  >
                    {children(
                      b.body,
                      b.id,
                      b.type === 'repeat'
                        ? message(englishCopy.insideRepeatTimesTimes, {
                            times: b.times,
                          })
                        : message(grove.inside, { block: label(b) }),
                    )}
                  </div>
                )}
                {isCondition(b) && b.otherwise && (
                  <div role="group" className="repeat-body">
                    <div className="else-label">
                      <strong>{message(grove.else)}</strong>
                      {python && !mission && (
                        <span className="else-python">
                          <small>{python.map.byId.get(elsePath(b.id))}</small>
                          <code>
                            {
                              pythonLines?.[
                                (python.map.byId.get(elsePath(b.id)) ?? 1) - 1
                              ]
                            }
                          </code>
                        </span>
                      )}
                    </div>
                    {children(b.otherwise, elsePath(b.id), message(grove.else))}
                  </div>
                )}

                {(problem || (current && failure)) && (
                  <p className="block-note" id={'note-' + b.id}>
                    {current && failure
                      ? display(failure)
                      : display(
                          problem &&
                            (isCondition(b) && problem.reason === 'empty'
                              ? grove.conditionEmpty
                              : messages[problem.reason]),
                        )}
                  </p>
                )}
              </div>
            </Fragment>
          );
        })}
        {renderGap(parent, blocks.length)}
      </>
    );
  }
  return (
    <>
      <section
        onFocusCapture={(e) => preview(e.target)}
        onBlurCapture={(e) => preview(e.relatedTarget)}
        onPointerDownCapture={(e) => preview(e.target)}
        onPointerUpCapture={() => preview(document.activeElement)}
        data-loop-editor={mission?.features.includes('for') || undefined}
        data-running={running || undefined}
        className="work-card block-editor"
        aria-label={message(englishCopy.blockEditor)}
      >
        {!mission && (
          <div className="card-head">
            <h2>{message(englishCopy.blocks)}</h2>
            <span className="meta">
              {blockCount(doc)}
              {options.maxBlocks !== undefined
                ? display(' / ' + options.maxBlocks)
                : ''}{' '}
              {message(englishCopy.blocks2)}
            </span>
          </div>
        )}
        {swapping && (
          <section
            ref={swapPanel}
            className="swap-picker"
            aria-label={message(englishCopy.swapFor)}
          >
            <strong>{message(englishCopy.swapFor)}</strong>
            {isCondition(swapping.block) &&
              (() => {
                const b = swapping.block;
                const updateCondition = (
                  patch: Parameters<typeof changeCondition>[2],
                ) => {
                  apply(changeCondition(doc, b.id, patch, options), b.id, true);
                  setSwapId(undefined);
                };
                return (
                  <>
                    <strong>{message(grove.sensor)}</strong>
                    {COMMANDS.filter((c) => c.kind === 'query')
                      .filter(
                        (c) =>
                          !options.unlockedCommands ||
                          options.unlockedCommands.includes(c.name),
                      )
                      .map((s) => (
                        <button
                          key={s.name}
                          aria-pressed={b.sensor === s.name}
                          onClick={() => updateCondition({ sensor: s.name })}
                        >
                          <BlockIcon name={sensorIcons[s.name]} />
                          {message(grove[s.name])}
                        </button>
                      ))}
                    {mission?.conditionBlocks?.includes('not') && (
                      <button
                        aria-pressed={b.negated}
                        onClick={() => updateCondition({ negated: !b.negated })}
                      >
                        {message(grove.not)}
                      </button>
                    )}
                    {b.otherwise && (
                      <button
                        onClick={() =>
                          updateCondition({
                            body: b.otherwise!,
                            otherwise: b.body,
                          })
                        }
                      >
                        {message(grove.swap)}
                      </button>
                    )}
                  </>
                );
              })()}
            {swapping.block.type === 'repeat' &&
              [swapping.block.times - 1, swapping.block.times + 1]
                .filter((n) => n >= 1 && n <= 20)
                .map((n) => (
                  <button
                    key={n}
                    onKeyDown={closePickerOnEscape}
                    onClick={() => {
                      apply(
                        setTimes(doc, swapping.block.id, n),
                        swapping.block.id,
                        true,
                      );
                      setSwapId(undefined);
                    }}
                  >
                    {message(englishCopy.repeatNTimes, { n })}
                    {presentation().locale !== 'en' && (
                      <code className="command-caption">
                        {' for i in range(' + n + '):'}
                      </code>
                    )}
                  </button>
                ))}
            {[
              ...actions
                .filter(
                  (c) =>
                    !options.unlockedCommands ||
                    options.unlockedCommands.includes(c.name),
                )
                .map((c) => c.name),
              ...(allowRepeat ? ['repeat' as const] : []),
            ].map((name) => (
              <button
                onKeyDown={closePickerOnEscape}
                key={name}
                onClick={() => {
                  apply(
                    swapBlock(doc, swapping.block.id, name, options),
                    swapping.block.id,
                    true,
                  );
                  setSwapId(undefined);
                }}
              >
                <BlockIcon name={name} /> {display(name.replace(/_/g, ' '))}
                {presentation().locale !== 'en' && (
                  <code className="command-caption">
                    {' '}
                    {name === 'repeat' ? 'for i in range(3):' : name + '()'}
                  </code>
                )}
              </button>
            ))}
            <button
              onKeyDown={closePickerOnEscape}
              onClick={() => {
                setSwapId(undefined);
                focus(swapping.block.id);
              }}
            >
              {message(englishCopy.cancel)}
            </button>
          </section>
        )}
        {hintPanel}
        {ghost.length > 0 && (
          <div className="ghosts">
            {ghost.map((b, i) => {
              const name =
                b.type === 'command'
                  ? b.name
                  : b.type === 'repeat'
                    ? 'repeat'
                    : 'eye';
              const caption = isCondition(b)
                ? conditionLabel(b)
                : message(name.replace(/_/g, ' '));
              const code =
                b.type === 'command'
                  ? b.name + '()'
                  : b.type === 'repeat'
                    ? 'for i in range(' + b.times + '):'
                    : conditionCode(b);
              return (
                <button
                  className="ghost-block"
                  key={i}
                  aria-label={message(englishCopy.copyValue, {
                    value:
                      caption +
                      (presentation().locale !== 'en' ? ' ' + code : ''),
                  })}
                  onClick={() =>
                    add(
                      b.type === 'command'
                        ? command(b.name, nextId)
                        : b.type === 'repeat'
                          ? repeat(b.times, nextId)
                          : {
                              ...condition(
                                b.type,
                                b.sensor,
                                nextId,
                                !!b.otherwise,
                              ),
                              negated: b.negated,
                            },
                    )
                  }
                >
                  <BlockIcon name={name} /> {caption}
                  {presentation().locale !== 'en' && (
                    <code className="command-caption"> {code}</code>
                  )}
                </button>
              );
            })}
          </div>
        )}
        <div
          inert={demonstrating}
          className="palette"
          aria-label={message(englishCopy.blockPalette)}
        >
          {actions
            .filter(
              (c) =>
                !options.unlockedCommands ||
                options.unlockedCommands.includes(c.name),
            )
            .map((c) => (
              <button
                key={c.name}
                data-kind={c.name}
                data-turn={c.name.startsWith('turn_') ? c.name : undefined}
                aria-label={message(englishCopy.addValue, {
                  value:
                    (mission && c.name === 'pick_up'
                      ? message(play.grab)
                      : message(c.name.replace(/_/g, ' '))) +
                    (presentation().locale !== 'en' ? ' ' + c.name + '()' : ''),
                })}
                onClick={() => {
                  if (mission) sound('add');
                  add(command(c.name, nextId));
                }}
              >
                <span aria-hidden="true">
                  <BlockIcon name={c.name} />
                </span>{' '}
                {mission
                  ? message(tileWords[c.name])
                  : display(c.name.replace(/_/g, ' '))}
                {presentation().locale !== 'en' && (
                  <code className="command-caption"> {c.name + '()'}</code>
                )}
                {mission?.id === 'can-01' &&
                  c.name === 'move' &&
                  selected?.block.type === 'repeat' &&
                  !selected.block.body.length && <PointHand />}
              </button>
            ))}
          {mission?.conditionBlocks?.map((kind) =>
            kind === 'not' ? null : (
              <button
                key={kind}
                data-kind="sensor"
                onClick={() =>
                  add(
                    condition(
                      kind === 'while' ? 'while' : 'if',
                      kind === 'if' ? 'on_battery' : 'path_clear',
                      nextId,
                      kind === 'ifElse',
                    ),
                  )
                }
                aria-label={message(englishCopy.addValue, {
                  value: message(grove[kind]),
                })}
              >
                <BlockIcon name="eye" />
                {message(grove[kind])}
              </button>
            ),
          )}
          {guidePalette && <PointHand />}
          {allowRepeat && (
            <button
              className="loop-button"
              onClick={() => add(repeat(3, nextId))}
              aria-label={
                presentation().locale === 'en'
                  ? message(englishCopy.addRepeat)
                  : message(englishCopy.addValue, {
                      value:
                        message(englishCopy.repeat3) + ' for i in range(3):',
                    })
              }
            >
              <BlockIcon name="repeat" />
              {message(mission ? englishCopy.repeat : englishCopy.repeat3)}
              {presentation().locale !== 'en' && (
                <code className="command-caption"> for i in range(3):</code>
              )}
              {mission?.id === 'can-01' && !list.length && <PointHand />}
            </button>
          )}
        </div>
        <div inert={demonstrating} className="edit-bar">
          {mission ? (
            <h2 className="sr-only">
              {message(englishCopy.robotSPlan)}
              {mission.starterSource && !h.past.length && <PointHand />}
            </h2>
          ) : (
            <h3>{message(englishCopy.program)}</h3>
          )}
          {planAction}
          {python && !mission && (
            <span className="python-caption">
              {message(englishCopy.python)}
            </span>
          )}
          {!mission && (
            <button disabled={!h.past.length} onClick={() => update(undo(h))}>
              <BlockIcon name="reset" />
              {message(englishCopy.undo)}
            </button>
          )}
          {!mission && (
            <button disabled={!h.future.length} onClick={() => update(redo(h))}>
              <BlockIcon name="forward" />
              {message(englishCopy.redo)}
            </button>
          )}
          {(!mission || mission.ui.controls.includes('clear')) && (
            <button
              className="clear-plan"
              aria-label={message(englishCopy.clear)}
              disabled={!list.length}
              onClick={() => {
                select(null);
                update(record(h, { blocks: [] }));
              }}
            >
              {mission && <BlockIcon name="trash" />}
              {message(englishCopy.clear)}
            </button>
          )}
        </div>
        <div className={mission ? 'plan-lane' : undefined}>
          <div
            inert={demonstrating}
            data-python={!!python && !mission}
            className={'block-tree' + (drag ? ' dragging' : '')}
            role="tree"
            aria-label={message(englishCopy.programBlocks)}
            ref={tree}
            tabIndex={list.length ? -1 : 0}
          >
            {children(doc.blocks, null, '')}
          </div>
          {mission && (
            <button
              className="append-slot"
              title={message(play.slot)}
              onClick={() => {
                select(null);
                setMore(false);
                setSwapId(undefined);
                setInsertion({ parent: null, index: doc.blocks.length });
                tree.current
                  ?.closest('.block-editor')
                  ?.querySelector<HTMLButtonElement>('.palette button')
                  ?.focus();
              }}
            >
              <BlockIcon name="plus" />
              <small>{message(actionCopy.addBlock)}</small>
            </button>
          )}
        </div>
        {branch && branchBlock && (
          <div
            className="branch-tools"
            role="group"
            aria-label={conditionLabel(branchBlock)}
          >
            <button
              className="branch-slot"
              aria-pressed={insertion?.parent === branchBlock.id}
              onClick={() =>
                setInsertion({
                  parent: branchBlock.id,
                  index: branchBlock.body.length,
                })
              }
            >
              {message(grove.yes)}
            </button>
            {branchBlock.otherwise && (
              <button
                className="branch-slot"
                aria-pressed={insertion?.parent === elsePath(branchBlock.id)}
                onClick={() =>
                  setInsertion({
                    parent: elsePath(branchBlock.id),
                    index: branchBlock.otherwise!.length,
                  })
                }
              >
                {message(grove.no)}
              </button>
            )}
            <button
              className="branch-slot"
              onClick={() =>
                setInsertion({ parent: branch.parent, index: branch.index + 1 })
              }
            >
              {message(grove.after)}
            </button>
          </div>
        )}
        <div
          inert={demonstrating}
          className="block-tools"
          data-open={!mission || (!!selected && more) || !!drag}
        >
          {mission && selected && !more && (
            <button
              className="more-block"
              aria-label={message(englishCopy.moreBlockActions)}
              aria-expanded={more}
              onClick={() => setMore(!more)}
            >
              <BlockIcon name="more" />
              <small>{message(actionCopy.moreActions)}</small>
            </button>
          )}
          {(!mission || (selected && more)) && (
            <>
              <button
                disabled={!selected || selected.index === 0}
                onClick={() => selected && shift(selected, -1)}
              >
                <BlockIcon name="move" />
                {message(mission ? play.slideLeft : englishCopy.moveUp)}
              </button>
              <button
                disabled={
                  !selected ||
                  !list.some(
                    (e) =>
                      e.parent === selected.parent &&
                      e.index === selected.index + 1,
                  )
                }
                onClick={() => selected && shift(selected, 1)}
              >
                <BlockIcon name="down" />
                {message(mission ? play.slideRight : englishCopy.moveDown)}
              </button>
              <button
                disabled={!selected}
                onClick={() =>
                  selected &&
                  apply(duplicate(doc, selected.block.id, nextId, options))
                }
              >
                {message(englishCopy.duplicate)}
              </button>
            </>
          )}
          <button
            data-trash=""
            className={over === 'trash' ? 'trash over' : 'trash'}
            disabled={!selected && !drag}
            onClick={() => selected && discard(selected)}
          >
            <BlockIcon name="trash" />
            {message(englishCopy.trash)}
          </button>
        </div>
        {drag &&
          matchMedia('(max-width:740px)').matches &&
          document.querySelector('.transport') &&
          createPortal(
            <button
              className={'drag-trash' + (over === 'trash' ? ' over' : '')}
              data-trash=""
              onClick={() => dropAt(drag, 'trash')}
            >
              {message(englishCopy.dropInTrash)}
            </button>,
            document.querySelector('.transport')!,
          )}
        <div aria-live="polite" className="block-notice">
          {display(notice)}
          {extendPlan &&
            (h.past.length > 0 || notice) &&
            blockCount(doc) +
              Number(!!mission?.conditionBlocks?.includes('ifElse')) >=
              (options.maxBlocks ?? Infinity) && (
              <button
                onClick={() => {
                  setNotice('');
                  extendPlan();
                }}
              >
                {message(goalText.longer)}
              </button>
            )}
        </div>
      </section>
      {mission && python && (
        <section
          className="mission-python"
          aria-label={message(englishCopy.python)}
        >
          <header>
            <strong>{message(englishCopy.python)}</strong>
            <button onClick={closePython} aria-label={message(play.close)}>
              {message(play.close)}
            </button>
          </header>
          {pythonLines?.map((line, i) => {
            const mapped = python.map.byLine.get(i + 1);
            const id = mapped?.replace(/:else$/, '');
            return (
              <button
                className={
                  'python-line' +
                  (line.trim() === 'else:' ? ' else-python' : '')
                }
                key={i}
                aria-pressed={!!id && (active === id || selection === id)}
                aria-current={active === id && id ? 'step' : undefined}
                onClick={() => {
                  if (id) {
                    select(id);
                    setMore(true);
                    setInsertion(undefined);
                  }
                }}
              >
                <small>{i + 1}</small>
                <code>{line}</code>
              </button>
            );
          })}
        </section>
      )}
    </>
  );
});
