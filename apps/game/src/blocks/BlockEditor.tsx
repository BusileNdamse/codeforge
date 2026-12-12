import actionCopy from '../i18n/english/Screens.json';
import play from '../i18n/english/Play.json';
import grove from '../i18n/english/Grove.json';
import factory from '../i18n/english/Factory.json';
import {
  isGroup,
  call,
  nameIssue,
  addNumberSlot,
  setCallNumber,
  setRepeatSlot,
  definitionDependsOn,
} from '@codeforge/blocks';
import { BlockNaming, MadeBadge, coverColor } from './Workbench';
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
    ? message(englishCopy.repeatTimesTimes, { times: b.slot ?? b.times })
    : isCondition(b)
      ? conditionLabel(b)
      : message(
          b.name.replace(/_/g, ' ') +
            (b.type === 'call' && b.value !== undefined ? ' ' + b.value : ''),
        );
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
export type TutorialTip =
  'tray' | 'edit' | 'repeat' | 'go' | 'step' | 'notebookDone';
interface Props {
  callNumber?: number | undefined;
  callIds?: readonly string[] | undefined;
  coachSlot?: boolean;
  coachingBlock?: string | undefined;
  seenNotebookDone: boolean;
  hand: TutorialTip | undefined;
  teach: (tip: TutorialTip) => void;
  writePython?: (() => void) | undefined;
  closePython?: (() => void) | undefined;
  completedIds?: ReadonlySet<string | undefined>;
  extendPlan?: (() => void) | undefined;
  addedIds?: ReadonlySet<string> | undefined;
  planAction?: React.ReactNode;
  python?: ReturnType<typeof import('@codeforge/blocks').toSource> | undefined;
  mission?: LevelDefinition | undefined;
  running?: boolean;
  demonstrating?: boolean;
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
function PlanIcon({ block }: { block: Block }) {
  if (block.type === 'call') return <MadeBadge name={block.name} />;
  if (!isCondition(block))
    return (
      <BlockIcon name={block.type === 'command' ? block.name : 'repeat'} />
    );
  return (
    <span className="condition-picture" aria-hidden="true">
      <BlockIcon name="eye" />
      <BlockIcon name={sensorIcons[block.sensor]} />
      {block.negated && <small>{message(grove.not)}</small>}
    </span>
  );
}

function WholePlan({
  blocks,
  close,
}: {
  blocks: readonly Block[];
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    if (el.showModal) el.showModal();
    else {
      el.setAttribute('open', '');
      el.querySelector('button')?.focus();
    }
    return () => el.close?.();
  }, []);
  function group(items: readonly Block[]): React.ReactNode {
    return (
      <ol>
        {items.map((b) => (
          <li key={b.id} data-group={isGroup(b) || undefined}>
            <PlanIcon block={b} />{' '}
            <span className="whole-label">
              {b.type === 'command' ? message(tileWords[b.name]) : label(b)}
            </span>
            {isGroup(b) && group(b.body)}
            {isCondition(b) && b.otherwise && (
              <>
                {message(grove.no)}
                {group(b.otherwise)}
              </>
            )}
          </li>
        ))}
      </ol>
    );
  }
  return createPortal(
    <dialog
      ref={dialog}
      className="whole-plan"
      aria-labelledby="whole-title"
      onKeyDown={(e) => {
        if (typeof e.currentTarget.showModal === 'function') return;
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') {
          e.preventDefault();
          e.currentTarget.querySelector('button')?.focus();
        }
      }}
      onCancel={close}
    >
      <header>
        <h2 id="whole-title">{message(play.wholePlan)}</h2>
        <button onClick={close}>{message(play.close)}</button>
      </header>
      {group(blocks)}
    </dialog>,
    document.body,
  );
}
function ClearConfirmation({
  clear,
  close,
}: {
  clear: () => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    if (typeof el.showModal === 'function') el.showModal();
    else {
      el.setAttribute('open', '');
      el.querySelector('button')?.focus();
    }
    return () => el.close?.();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="play-sheet"
      aria-labelledby="clear-title"
      onCancel={close}
    >
      <h2 id="clear-title">{message(play.confirmClear)}</h2>
      <button onClick={close}>{message(play.no)}</button>
      <button onClick={clear}>{message(play.yes)}</button>
    </dialog>
  );
}
export const BlockEditor = memo(function BlockEditor({
  callIds,
  callNumber,
  coachingBlock,
  coachSlot,
  hand: queuedHand,
  seenNotebookDone,
  teach,
  completedIds,
  writePython,
  closePython,
  extendPlan,
  addedIds,
  counters,
  running,
  allowRepeat,
  python,
  mission,
  planAction,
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
  const [clearPrompt, setClearPrompt] = useState(false);
  const wholeButton = useRef<HTMLButtonElement>(null);
  const [whole, showWhole] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const lane = useRef<HTMLDivElement>(null);
  const [newest, setNewest] = useState<string>();
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  useEffect(() => () => clearTimeout(hold.current), []);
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
  const [naming, setNaming] = useState(false);
  const [namingSlot, setNamingSlot] = useState(false);
  const [editing, setEditing] = useState<string>();
  const def = doc.definitions?.find((d) => d.id === editing);
  const [addedInside, setAddedInside] = useState(false);
  const doneHand = !!def && addedInside && !seenNotebookDone;
  const hand = doneHand ? undefined : queuedHand;
  const mainCount = blockCount({ blocks: doc.blocks });
  const root = def?.id ?? null,
    roots = def?.body ?? doc.blocks;

  const list = useMemo(() => {
    const scope = doc.definitions?.find((d) => d.id === editing);
    return scope
      ? entries({ blocks: scope.body }).map((e) => ({
          ...e,
          parent: e.parent ?? scope.id,
        }))
      : entries({ blocks: doc.blocks });
  }, [doc, editing]);
  const count = mission?.notebook && !def ? blockCount(doc) : list.length;
  const activeBlock =
    callIds && doc.definitions?.length
      ? entries(doc).find((e) => e.block.id === active)?.block
      : undefined;
  const played =
    activeBlock?.type === 'call'
      ? doc.definitions?.find((d) => d.name === activeBlock.name)
      : callIds?.length
        ? doc.definitions?.find((d) =>
            entries({ blocks: d.body }).some((e) => e.block.id === active),
          )
        : undefined;
  const firstRepeat = list.find((e) => e.block.type === 'repeat')?.block.id;
  const byId = useMemo(() => new Map(list.map((e) => [e.block.id, e])), [list]);
  const [selection, select] = useState<string | null>(null),
    selected = selection === null ? undefined : byId.get(selection);
  const [insertion, setInsertion] = useState<Path>();
  const cursor: Path =
    insertion ??
    (selected
      ? isGroup(selected.block) && !selected.block.body.length
        ? { parent: selected.block.id, index: 0 }
        : { parent: selected.parent, index: selected.index + 1 }
      : { parent: root, index: roots.length });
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
  useEffect(() => {
    if (!more || !mission) return;
    const close = (event: Event) => {
      if (
        event.target instanceof Element &&
        !event.target.closest('.block-tools,.block-name,.swap-picker')
      )
        setMore(false);
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMore(false);
        setSwapId(undefined);
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [more, mission]);
  const sensorBlock =
    swapping && isCondition(swapping.block) ? swapping.block : undefined;
  function updateCondition(patch: Parameters<typeof changeCondition>[2]) {
    if (!sensorBlock) return;
    apply(
      changeCondition(doc, sensorBlock.id, patch, options),
      sensorBlock.id,
      true,
    );
    setSwapId(undefined);
  }
  function chooseBlock(id: string) {
    if (mission?.bugKind) teach('edit');
    const entry = byId.get(id);
    setInsertion(
      mission && entry?.block.type === 'command'
        ? { parent: root, index: roots.length }
        : undefined,
    );
    select(id);
    focus(id);
    setMore(true);
    setSwapId(!mission && entry && isCondition(entry.block) ? id : undefined);
  }
  const [notice, setNotice] = useState('');
  function changeBench(id?: string) {
    setAddedInside(false);
    setEditing(id);
    select(null);
    setMore(false);
    setSwapId(undefined);
    setInsertion(undefined);
    setNotice('');
  }

  const [drag, setDrag] = useState<string | null>(null),
    [over, setOver] = useState<Destination | null>(null);
  const [dragOrigin, setDragOrigin] = useState<Path>(cursor);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const tree = useRef<HTMLDivElement>(null),
    [pendingFocus, setPendingFocus] = useState<{ id: string }>();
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
    if (pendingFocus) focus(pendingFocus.id);
  }, [pendingFocus]);
  const update = useCallback(
    (next: History) => {
      setNotice('');
      setInsertion(undefined);
      commit(next);
    },
    [commit, setNotice, setInsertion],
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
      if (focusAfter) setPendingFocus({ id });
    }
    update(record(h, edit.doc));
  }
  useLayoutEffect(() => {
    const el = lane.current;
    if (!el || !mission) return;
    if (running) {
      // The running layout follows the active instruction, not the last edit.
      el.style.maxHeight = '';
      return;
    }
    function fit() {
      if (!el) return;
      const body = el.closest<HTMLElement>('.work-body'),
        editor = el.closest<HTMLElement>('.block-editor');
      if (
        body &&
        editor &&
        matchMedia('(max-width:740px) and (orientation:portrait)').matches
      ) {
        const board = body.querySelector<HTMLElement>('.board')!,
          world = board.querySelector<HTMLElement>('.world-view')!,
          footer = body.querySelector<HTMLElement>('.transport')!;
        const minBoard =
          parseFloat(
            getComputedStyle(body).getPropertyValue('--min-board-height'),
          ) || 112;
        const boardExtras = Array.from(board.children).reduce(
          (sum, n) =>
            sum +
            (n === world || getComputedStyle(n).position === 'absolute'
              ? 0
              : n.getBoundingClientRect().height),
          0,
        );
        const other = editor.offsetHeight - el.offsetHeight;
        const room = Math.floor(
          body.clientHeight -
            footer.offsetHeight -
            minBoard -
            boardExtras -
            other -
            16,
        );
        el.style.maxHeight =
          Math.max(120, Math.min(room, window.innerHeight * 0.42)) + 'px';
      } else el.style.maxHeight = '';
      const editorBox = el.closest('.block-editor')?.getBoundingClientRect();
      if (editorBox)
        el.parentElement?.style.setProperty(
          '--popup-bottom',
          Math.max(8, innerHeight - editorBox.top + 4) + 'px',
        );
      setOverflow(el.scrollHeight > el.clientHeight + 1);
      const tiles = Array.from(el.querySelectorAll<HTMLElement>('[data-row]'));
      const tile =
        tiles.find((n) => n.dataset.row === newest) ?? tiles[tiles.length - 1];
      if (tile) {
        const a = tile.getBoundingClientRect(),
          b = el.getBoundingClientRect();
        if (a.bottom > b.bottom) el.scrollTop += a.bottom - b.bottom;
        if (a.top < b.top) el.scrollTop += a.top - b.top;
      }
    }
    fit();
    let fitFrame = 0;
    const observer =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            cancelAnimationFrame(fitFrame);
            fitFrame = requestAnimationFrame(fit);
          })
        : undefined;
    observer?.observe(el);
    const body = el.closest('.work-body');
    if (body) {
      observer?.observe(body);
      for (const part of body.querySelectorAll(
        '.goal-list,.world-strip,.board-message,.transport,.block-editor,.palette,.branch-tools,.world-view',
      ))
        observer?.observe(part);
    }
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(fitFrame);
    };
  }, [doc, mission, newest, running]);
  function add(b: Block) {
    setNewest(b.id);
    setMore(false);
    setSwapId(undefined);
    const destination =
      mission && !insertion && selected && !isGroup(selected.block)
        ? {
            parent: selected.parent,
            index: list.filter((e) => e.parent === selected.parent).length,
          }
        : cursor;
    const edit = insertAt(doc, destination, b, options);
    if (!edit.reason) {
      teach('tray');
      if (def) setAddedInside(true);
    }
    apply(edit, b.id);
  }
  function discard(e: Entry, focusAfter = false) {
    setMore(false);
    const result = remove(doc, e.block.id);
    const remaining = entries(result.doc);
    const next =
      remaining[Math.min(list.indexOf(e), remaining.length - 1)]?.block.id;
    apply(result, next ?? '', focusAfter);
    if (focusAfter && !next) tree.current?.focus();
  }
  function shift(e: Entry, by: number) {
    setMore(false);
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
      if (isGroup(e.block) && part >= 0.3 && part <= 0.7)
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
  function trackDrag(ev: PointerEvent<HTMLButtonElement>, id: string) {
    if (drag !== id || !ev.currentTarget.hasPointerCapture(ev.pointerId))
      return;
    pointer.current = { x: ev.clientX, y: ev.clientY };
    setOver(hit(ev.clientX, ev.clientY));
  }
  function releaseDrag(ev: PointerEvent<HTMLButtonElement>, id: string) {
    clearTimeout(hold.current);
    if (!ev.currentTarget.hasPointerCapture(ev.pointerId)) return;
    ev.currentTarget.releasePointerCapture(ev.pointerId);
    const origin = pointerStart.current;
    pointerStart.current = null;
    const moved =
      origin && Math.hypot(ev.clientX - origin.x, ev.clientY - origin.y) > 5;
    dropAt(id, moved ? hit(ev.clientX, ev.clientY) : null);
  }
  function cancelDrag() {
    clearTimeout(hold.current);
    setDrag(null);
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
        if (before && isGroup(before))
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
        if (mission) {
          setMore(false);
          setDragOrigin(cursor);
          setDrag(id);
          setOver({ parent: entry.parent, index: entry.index });
          setNotice(englishCopy.useArrowKeysToMovePressEnterToDrop);
        }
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
            current = b.id === active || !!callIds?.includes(b.id),
            chosen = selected?.block.id === b.id;
          const counter = counters?.get(b.id);
          const codeCaption =
            b.type === 'repeat'
              ? 'for i in range(' + (b.slot ?? b.times) + '):'
              : isCondition(b)
                ? conditionCode(b)
                : b.name +
                  '(' +
                  (b.type === 'call' ? (b.value ?? '') : '') +
                  ')';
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
                  data-new={newest === b.id || undefined}
                  style={{ '--block-depth': e.depth } as React.CSSProperties}
                  data-coached={
                    (!!coachingBlock &&
                      b.type === 'call' &&
                      b.name === coachingBlock) ||
                    undefined
                  }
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
                          ...(b.type === 'repeat' ||
                          (b.type === 'call' && b.value !== undefined)
                            ? ['times']
                            : []),
                          ...(!mission ? ['drag-label'] : []),
                        ]
                          .map((part) => part + '-' + b.id)
                          .join(' ')
                  }
                  aria-expanded={isGroup(b) ? true : undefined}
                  aria-selected={chosen}
                  aria-current={current ? 'step' : undefined}
                  tabIndex={chosen || (!selected && list[0] === e) ? 0 : -1}
                  aria-owns={isGroup(b) ? 'group-' + b.id : undefined}
                  aria-describedby={
                    problem || (current && failure) ? 'note-' + b.id : undefined
                  }
                  onFocus={(event) => {
                    if (event.target === event.currentTarget) {
                      select(b.id);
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
                    onPointerDown={(ev) => {
                      if (!mission || ev.button !== 0) return;
                      const button = ev.currentTarget,
                        id = ev.pointerId;
                      const x = ev.clientX,
                        y = ev.clientY;
                      held.current = false;
                      clearTimeout(hold.current);
                      hold.current = setTimeout(() => {
                        if (!button.isConnected) return;
                        held.current = true;
                        setMore(false);
                        setSwapId(undefined);
                        button.setPointerCapture(id);
                        pointerStart.current = { x, y };
                        setDragOrigin(cursor);
                        select(b.id);
                        setDrag(b.id);
                        setOver(null);
                      }, 420);
                    }}
                    onPointerLeave={() => clearTimeout(hold.current)}
                    onPointerMove={(ev) => trackDrag(ev, b.id)}
                    onPointerUp={(ev) => releaseDrag(ev, b.id)}
                    onPointerCancel={cancelDrag}

                    onClick={() => {
                      if (held.current) {
                        held.current = false;
                        return;
                      }
                      chooseBlock(b.id);
                    }}
                  >
                    <span aria-hidden="true">
                      {current && !mission && !isCondition(b) ? (
                        <BlockIcon name="executing" />
                      ) : (
                        <PlanIcon block={b} />
                      )}
                    </span>{' '}
                    <span
                      id={'caption-' + b.id}
                      className={
                        mission && b.type !== 'call' ? 'sr-only' : undefined
                      }
                    >
                      {' '}
                      {visibleLabel}{' '}
                      {!python && translated && (
                        <code className="command-caption"> {codeCaption}</code>
                      )}
                    </span>
                  </button>
                  {hand === 'edit' && e === list[0] && <PointHand />}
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

                  {b.type === 'call' && b.value !== undefined && (
                    <div
                      className="stepper"
                      aria-label={message(factory.slotValue)}
                      role="group"
                    >
                      <button
                        aria-label={message(play.fewer)}
                        disabled={b.value === 1}
                        onClick={() =>
                          apply(setCallNumber(doc, b.id, b.value! - 1), b.id)
                        }
                      >
                        <BlockIcon name="minus" />
                      </button>
                      <output id={'times-' + b.id}>{b.value}</output>
                      <button
                        aria-label={message(play.moreTimes)}
                        disabled={b.value === 9}
                        onClick={() =>
                          apply(setCallNumber(doc, b.id, b.value! + 1), b.id)
                        }
                      >
                        <BlockIcon name="plus" />
                      </button>
                    </div>
                  )}
                  {b.type === 'repeat' && (
                    <div
                      data-coached={
                        (coachSlot &&
                          !!coachingBlock &&
                          coachingBlock === def?.name &&
                          !b.slot) ||
                        undefined
                      }
                      className="stepper"
                      id={'count-' + b.id}
                      role="group"
                      aria-label={message(englishCopy.repeatCount)}
                    >
                      <button
                        aria-label={message(
                          mission
                            ? play.fewer
                            : englishCopy.decreaseRepeatCount,
                        )}
                        hidden={!!b.slot}
                        disabled={!!b.slot || b.times <= 1}
                        onClick={() => {
                          teach('repeat');
                          apply(setTimes(doc, b.id, b.times - 1), b.id);
                        }}
                      >
                        <BlockIcon name="minus" />
                      </button>
                      <span
                        hidden={!!b.slot}
                        id={b.slot ? undefined : 'times-' + b.id}
                      >
                        {' '}
                        {b.slot ??
                          (mission
                            ? message(play.times, { count: b.times })
                            : b.times)}{' '}
                      </span>
                      {def?.slot && (
                        <button
                          className="slot-chip"
                          id={b.slot ? 'times-' + b.id : undefined}
                          aria-pressed={!!b.slot}
                          onClick={() =>
                            apply(
                              setRepeatSlot(
                                doc,
                                b.id,
                                b.slot ? undefined : def.slot,
                              ),
                              b.id,
                            )
                          }
                        >
                          {def.slot}
                        </button>
                      )}
                      {hand === 'repeat' && firstRepeat === b.id && (
                        <PointHand />
                      )}
                      <button
                        aria-label={message(
                          mission
                            ? play.moreTimes
                            : englishCopy.increaseRepeatCount,
                        )}
                        hidden={!!b.slot}
                        disabled={!!b.slot || b.times >= 20}
                        onClick={() => {
                          teach('repeat');
                          apply(setTimes(doc, b.id, b.times + 1), b.id);
                        }}
                      >
                        <BlockIcon name="plus" />
                      </button>
                    </div>
                  )}
                  {!mission && (
                    <button
                      id={'handle-' + b.id}
                      className="handle"
                      aria-label={message(englishCopy.dragValue, {
                        value: label(b),
                      })}
                      aria-pressed={drag === b.id}
                      onPointerDown={(ev) => pointerDown(ev, b.id)}
                      onPointerMove={(ev) => trackDrag(ev, b.id)}
                      onPointerUp={(ev) => releaseDrag(ev, b.id)}
                      onPointerCancel={cancelDrag}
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
                  )}
                </div>
                {isGroup(b) && (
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
        data-notebook={!!mission?.notebook || undefined}
        data-workbench={def?.name}
        data-notebook-python={(!!mission?.notebook && !!python) || undefined}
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
            {sensorBlock && (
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
                      aria-pressed={sensorBlock.sensor === s.name}
                      onClick={() => updateCondition({ sensor: s.name })}
                    >
                      <BlockIcon name={sensorIcons[s.name]} />
                      {message(grove[s.name])}
                    </button>
                  ))}
                {mission?.conditionBlocks?.includes('not') && (
                  <button
                    aria-pressed={sensorBlock.negated}
                    onClick={() =>
                      updateCondition({ negated: !sensorBlock.negated })
                    }
                  >
                    {message(grove.not)}
                  </button>
                )}
                {sensorBlock.otherwise && (
                  <button
                    onClick={() =>
                      updateCondition({
                        body: sensorBlock.otherwise!,
                        otherwise: sensorBlock.body,
                      })
                    }
                  >
                    {message(grove.swap)}
                  </button>
                )}
              </>
            )}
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
        {namingSlot && def && (
          <BlockNaming
            title={factory.nameSlot}
            moves={[]}
            suggestions={['steps', 'times', 'how_many']}
            takenNames={(doc.definitions ?? []).map((d) => d.name)}
            close={() => setNamingSlot(false)}
            addName={(name) => {
              const edit = addNumberSlot(doc, def.id, name);
              if (edit.reason) return message(messages[edit.reason]);
              update(record(h, edit.doc));
              setNamingSlot(false);
            }}
          />
        )}
        {naming && mission?.notebook && (
          <BlockNaming
            moves={mission.notebook.chunk}
            suggestions={mission.notebook.names}
            takenNames={(doc.definitions ?? []).flatMap((d) =>
              d.slot ? [d.name, d.slot] : [d.name],
            )}
            close={() => setNaming(false)}
            addName={(name) => {
              const problem =
                nameIssue(name) ??
                (doc.definitions?.some(
                  (d) => d.name === name || d.slot === name,
                )
                  ? 'taken'
                  : undefined);
              if (problem) return message(messages[problem]);
              const id = nextId();
              update(
                record(h, {
                  ...doc,
                  definitions: [
                    ...(doc.definitions ?? []),
                    { name, id, body: [] },
                  ],
                }),
              );
              setNaming(false);
              changeBench(id);
            }}
          />
        )}
        {hintPanel}
        {ghost.length > 0 && (
          <div className="ghosts">
            {ghost.map((b, i) => {
              const name =
                b.type === 'command' || b.type === 'call'
                  ? b.name
                  : b.type === 'repeat'
                    ? 'repeat'
                    : 'eye';
              const caption = isCondition(b)
                ? conditionLabel(b)
                : message(name.replace(/_/g, ' '));
              const code =
                b.type === 'command' || b.type === 'call'
                  ? b.name + '()'
                  : b.type === 'repeat'
                    ? 'for i in range(' + (b.slot ?? b.times) + '):'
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
                      b.type === 'call'
                        ? call(b.name, nextId, b.value)
                        : b.type === 'command'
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
                  <PlanIcon block={b} /> {caption}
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
          {mission?.notebook && (
            <>
              {!!def && (
                <strong className="tray-destination">
                  {message(factory.adding, { name: def.name })}
                </strong>
              )}
              <button onClick={() => setNaming(true)}>
                <BlockIcon name="plus" />
                {message(factory.make)}
              </button>
              {doc.definitions?.map((d) => (
                <button
                  data-made-call={d.name}
                  key={d.id}
                  disabled={!!def && definitionDependsOn(doc, d.name, def.name)}
                  aria-label={message(factory.use, { name: d.name })}
                  onClick={() =>
                    add(call(d.name, nextId, d.slot ? 1 : undefined))
                  }
                >
                  <MadeBadge name={d.name} />
                  {d.name}
                </button>
              ))}
            </>
          )}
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
                {hand === 'tray' && c.name === 'move' && <PointHand />}
                {mission
                  ? message(tileWords[c.name])
                  : display(c.name.replace(/_/g, ' '))}
                {presentation().locale !== 'en' && (
                  <code className="command-caption"> {c.name + '()'}</code>
                )}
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
            </button>
          )}
        </div>
        <div inert={demonstrating} className="edit-bar">
          {mission ? (
            <h2 className="sr-only">{message(englishCopy.robotSPlan)}</h2>
          ) : (
            <h3>{message(englishCopy.program)}</h3>
          )}
          {mission && !def && (
            <span className="plan-count">
              {message(count === 1 ? play.singleBlock : play.count, {
                count,
              })}
              {overflow && (
                <span className="scroll-cue"> · {message(play.scroll)}</span>
              )}
            </span>
          )}
          {def && (
            <button
              ref={wholeButton}
              className="folded-plan"
              onClick={() => showWhole(true)}
            >
              <BlockIcon name="grid" />
              {message(factory.planSummary, {
                size: message(mainCount === 1 ? play.singleBlock : play.count, {
                  count: mainCount,
                }),
              })}
            </button>
          )}
          {mission && !def && list.length > 0 && (
            <button
              ref={wholeButton}
              className="whole-trigger"
              onClick={() => showWhole(true)}
            >
              <BlockIcon name="grid" />
              {message(play.wholePlan)}
            </button>
          )}
          {whole && (
            <WholePlan
              blocks={doc.blocks}
              close={() => {
                showWhole(false);
                requestAnimationFrame(() =>
                  wholeButton.current?.focus({ preventScroll: true }),
                );
              }}
            />
          )}
          {mission?.notebook && !def && (
            <div
              className="definitions"
              role="group"
              aria-label={message(factory.my)}
            >
              <strong>{message(factory.my)}</strong>
              {(doc.definitions ?? []).map((d) => (
                <button
                  key={d.id}
                  data-coached={
                    (!!coachingBlock &&
                      definitionDependsOn(doc, d.name, coachingBlock)) ||
                    undefined
                  }
                  aria-label={message(factory.edit, { name: d.name })}
                  onClick={() => changeBench(d.id)}
                >
                  <MadeBadge name={d.name} />
                  {d.name}
                  <BlockIcon name="pencil" />
                </button>
              ))}
            </div>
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
              aria-label={message(mission ? play.clearAll : englishCopy.clear)}
              disabled={!list.length}
              onClick={() => {
                if (mission) {
                  setClearPrompt(true);
                  return;
                }
                select(null);
                update(
                  record(
                    h,
                    def
                      ? {
                          ...doc,
                          definitions: doc.definitions!.map((d) =>
                            d === def ? { ...d, body: [] } : d,
                          ),
                        }
                      : { ...doc, blocks: [] },
                  ),
                );
              }}
            >
              {mission && <BlockIcon name="trash" />}
              {message(mission ? play.clearAll : englishCopy.clear)}
            </button>
          )}
        </div>
        {clearPrompt && (
          <ClearConfirmation
            close={() => setClearPrompt(false)}
            clear={() => {
              setMore(false);
              select(null);
              update(
                record(
                  h,
                  def
                    ? {
                        ...doc,
                        definitions: doc.definitions!.map((d) =>
                          d === def ? { ...d, body: [] } : d,
                        ),
                      }
                    : { ...doc, blocks: [] },
                ),
              );
              setClearPrompt(false);
            }}
          />
        )}
        {played && (
          <aside
            className="playing-workbench"
            style={{ borderLeftColor: coverColor(played.name) }}
            aria-label={message(factory.notebook)}
          >
            <MadeBadge name={played.name} />
            <strong>{message(factory.inside, { name: played.name })}</strong>
            {played.slot && (
              <strong>
                {played.slot} ={' '}
                {activeBlock?.type === 'call' ? activeBlock.value : callNumber}
              </strong>
            )}
            {entries({ blocks: played.body }).map(({ block }) => (
              <span
                key={block.id}
                role="img"
                aria-current={active === block.id ? 'step' : undefined}
                aria-label={label(block)}
              >
                <PlanIcon block={block} />
              </span>
            ))}
          </aside>
        )}
        {def && (
          <header
            className="book-heading"
            style={{ borderLeftColor: coverColor(def.name) }}
          >
            <MadeBadge name={def.name} />
            <strong>{message(factory.inside, { name: def.name })}</strong>
            {mission?.notebook?.numbers &&
              (def.slot ? (
                <b>{def.slot}</b>
              ) : (
                <button onClick={() => setNamingSlot(true)}>
                  {message(factory.addSlot)}
                </button>
              ))}
            <button
              className="finish-block"
              onClick={() => {
                if (doneHand) teach('notebookDone');
                changeBench();
              }}
            >
              <BlockIcon name="check" />
              {message(factory.done)}
              {doneHand && <PointHand />}
            </button>
          </header>
        )}
        <div
          ref={lane}
          className={mission ? 'plan-lane' : undefined}
          style={
            {
              ...(def && { borderLeftColor: coverColor(def.name) }),
              '--tile-size':
                (list.length > 18
                  ? 32
                  : list.length > 12
                    ? 36
                    : list.length > 6
                      ? 42
                      : 50) + 'px',
            } as React.CSSProperties
          }
        >
          <div
            inert={demonstrating}
            data-python={!!python && !mission}
            className={'block-tree' + (drag ? ' dragging' : '')}
            role="tree"
            aria-label={
              def
                ? message(factory.inside, { name: def.name })
                : message(englishCopy.programBlocks)
            }
            ref={tree}
            tabIndex={list.length ? -1 : 0}
          >
            {children(roots, root, '')}
          </div>
          {mission && (
            <button
              className="append-slot"
              aria-label={message(play.slot)}
              onClick={() => {
                select(null);
                setMore(false);
                setSwapId(undefined);
                setInsertion({ parent: root, index: roots.length });
                tree.current
                  ?.closest('.block-editor')
                  ?.querySelector<HTMLButtonElement>('.palette button')
                  ?.focus();
              }}
            >
              <BlockIcon name="plus" />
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
          role="group"
          aria-label={message(englishCopy.moreBlockActions)}
          className="block-tools"
          data-open={!mission || (!!selected && more && !swapping && !drag)}
        >
          {(!mission || (selected && more)) && (
            <>
              <button
                disabled={!selected || selected.index === 0}
                onClick={() => selected && shift(selected, -1)}
              >
                <BlockIcon name={mission ? 'back' : 'move'} />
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
                <BlockIcon name={mission ? 'forward' : 'down'} />
                {message(mission ? play.slideRight : englishCopy.moveDown)}
              </button>
              {!mission && (
                <button
                  disabled={!selected}
                  onClick={() =>
                    selected &&
                    apply(duplicate(doc, selected.block.id, nextId, options))
                  }
                >
                  {message(englishCopy.duplicate)}
                </button>
              )}
              {mission &&
                selected &&
                (mission.bugKind || isCondition(selected.block)) && (
                  <button
                    onClick={() => {
                      setSwapId(selected.block.id);
                      setMore(false);
                      requestAnimationFrame(() =>
                        swapPanel.current?.querySelector('button')?.focus(),
                      );
                    }}
                  >
                    <BlockIcon name={mission.bugKind ? 'reset' : 'eye'} />
                    {message(mission.bugKind ? play.swap : grove.sensor)}
                  </button>
                )}
            </>
          )}
          <button
            data-trash=""
            className={over === 'trash' ? 'trash over' : 'trash'}
            disabled={!selected && !drag}
            onClick={() => selected && discard(selected)}
          >
            <BlockIcon name="trash" />
            {message(mission ? play.delete : englishCopy.trash)}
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
          data-notebook-python={!!mission.notebook || undefined}
          aria-label={message(englishCopy.python)}
        >
          <header>
            <strong>{message(englishCopy.python)}</strong>
            {mission.notebook &&
              doc.definitions?.map((d) => (
                <span className="python-key" key={d.id}>
                  <MadeBadge name={d.name} />
                  {d.name}
                </span>
              ))}
            {writePython && (
              <button onClick={writePython}>
                <BlockIcon name="code" />
                {message(factory.editCode)}
              </button>
            )}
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
                    if (doc.definitions?.length) {
                      const owner = doc.definitions.find(
                        (d) =>
                          d.id === id ||
                          entries({ blocks: d.body }).some(
                            (e) => e.block.id === id,
                          ),
                      );
                      changeBench(owner?.id);
                    }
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
