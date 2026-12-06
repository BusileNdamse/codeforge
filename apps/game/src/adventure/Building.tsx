import { Island } from '../menu/Island';
import { StopBadge, Stars, stopName } from '../menu/MapKit';
import menu from '../i18n/english/Menu.json';
import englishCopy from '../i18n/english/Building.json';
import { display, message } from '../i18n/messages';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { awakeningLab, lessons, type Look } from '@codeforge/content';
import { drawMachine, roomFloor } from '../world/rooms';
import { BoltPortrait } from '../world/BoltPortrait';
import './adventure.css';
import type { Progress } from '../region/progress';

export function Building({
  progress,
  enter,
  returning,
  look,
  mini = false,
  openRooms = false,
}: {
  progress: Progress;
  enter?: (i: number) => void;
  returning?: number | null;
  look?: Look;
  mini?: boolean;
  openRooms?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [travelling, travel] = useState<number | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (returning == null) return;
    const handle = requestAnimationFrame(() =>
      root.current
        ?.querySelector('.just-lit')
        ?.scrollIntoView({ block: 'nearest' }),
    );
    return () => cancelAnimationFrame(handle);
  }, [returning]);
  useLayoutEffect(() => {
    const canvases = root.current!.querySelectorAll<HTMLCanvasElement>(
      'canvas.machine-window',
    );
    const windows = Array.from(canvases, (cv, i) => {
      const level = awakeningLab[i]!,
        room = level.room,
        lit = !!progress[level.id],
        ctx = cv.getContext('2d')!;
      const bg = document.createElement('canvas');
      bg.width = cv.width;
      bg.height = cv.height;
      const b = bg.getContext('2d')!,
        color = roomFloor(room);
      b.fillStyle = lit ? color : '#263b47';
      b.fillRect(0, 0, 160, 65);
      b.fillStyle = lit ? '#798b80' : '#43545c';
      b.fillRect(0, 50, 160, 15);
      b.fillStyle = lit ? '#77898a' : '#344d5b';
      for (let x = 6; x < 160; x += 30) {
        b.fillRect(x, 0, 3, 52);
        b.fillRect(x, 48, 30, 3);
      }
      b.strokeStyle = lit ? '#b18357' : '#627584';
      b.lineWidth = 3;
      b.beginPath();
      b.moveTo(0, 22);
      b.lineTo(33, 22);
      b.lineTo(41, 14);
      b.lineTo(59, 14);
      b.stroke();
      // The room's side walls hold props so the central mechanism stays legible.
      const metal = lit ? '#526c70' : '#617986';
      b.strokeStyle = metal;
      b.fillStyle = metal;
      b.lineWidth = 2;
      for (const [n, prop] of room.props.entries()) {
        const x = n ? 131 : 20;
        if (['windows', 'meter', 'tank'].includes(prop)) {
          b.fillStyle = '#152f40';
          b.fillRect(x - 11, 9, 23, 23);
          b.fillStyle = lit ? '#8bd0cd' : '#486879';
          b.fillRect(x - 8, 12, 17, 16);
          b.fillStyle = metal;
          b.fillRect(x, 10, 2, 22);
          b.fillRect(x - 10, 19, 22, 2);
        } else if (['rails', 'girders', 'hazards'].includes(prop)) {
          b.beginPath();
          b.moveTo(x - 9, 49);
          b.lineTo(x - 9, 3);
          b.lineTo(x + 11, 26);
          b.lineTo(x - 9, 46);
          b.stroke();
        } else if (['lamps', 'aerials'].includes(prop)) {
          b.fillRect(x, 0, 2, 13);
          b.fillStyle = lit ? '#ffce78' : '#7b8181';
          b.beginPath();
          b.arc(x + 1, 15, 5, 0, Math.PI * 2);
          b.fill();
          b.fillRect(x - 7, 12, 16, 4);
        } else if (['workbench', 'planters'].includes(prop)) {
          b.fillStyle = lit ? '#9d674a' : '#6f6860';
          b.fillRect(x - 14, 34, 28, 4);
          b.fillRect(x - 12, 38, 3, 13);
          b.fillRect(x + 8, 38, 3, 13);
          b.fillStyle = lit ? '#769a68' : '#687d75';
          b.fillRect(x - 5, 24, 9, 10);
        } else {
          b.fillStyle = metal;
          for (let j = 0; j < 4; j++) b.fillRect(x - 9, 27 + j * 4, 18, 2);
        }
      }
      return { ctx, room, lit, bg };
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function draw(all: boolean) {
      const start = performance.now();
      for (const { ctx, room, lit, bg } of windows) {
        if (!all && !lit) continue;
        ctx.drawImage(bg, 0, 0);
        ctx.save();
        ctx.translate(80, 30);
        ctx.scale(48, 48);
        ctx.translate(-room.mount[0] - 0.5, -room.mount[1] - 0.5);
        drawMachine(
          ctx,
          room,
          lit ? 1 : 0,
          reduced.matches ? 0 : start / 1000,
          reduced.matches,
        );
        ctx.restore();
      }
      if (import.meta.env.MODE === 'benchmark')
        performance.measure('building-draw', { start, end: performance.now() });
    }
    draw(true);
    let timer: ReturnType<typeof setInterval> | undefined;
    function schedule() {
      clearInterval(timer);
      if (!document.hidden && !reduced.matches)
        timer = setInterval(() => draw(false), 180);
    }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    reduced.addListener(schedule);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeListener(schedule);
    };
  }, [progress]);
  function visit(i: number, target: HTMLButtonElement) {
    if (
      !enter ||
      travelling !== null ||
      (!openRooms && i > 0 && !progress[awakeningLab[i - 1]!.id])
    )
      return;
    const el = root.current!,
      rect = el.getBoundingClientRect(),
      dest = target.getBoundingClientRect();
    const doors = el.querySelectorAll('.room-door');
    const prev = doors[Math.max(0, i - 1)]?.getBoundingClientRect() ?? dest;
    for (const [name, n] of Object.entries({
      x: dest.left + dest.width / 2 - rect.left,
      y: dest.top + dest.height / 2 - rect.top,
      dx: prev.left - dest.left,
      dy: prev.top - dest.top,
    }))
      el.style.setProperty('--walk-' + name, n + 'px');
    const facade = el.querySelector<HTMLElement>('.cutaway')!;
    const house = facade.getBoundingClientRect();
    facade.style.transformOrigin =
      dest.left +
      dest.width / 2 -
      house.left +
      'px ' +
      (dest.top + dest.height / 2 - house.top) +
      'px';
    travel(i);
    timer.current = setTimeout(
      () => enter(i),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 620,
    );
  }
  const next = awakeningLab.findIndex((l) => !progress[l.id]);
  return (
    <div
      ref={root}
      className={
        'forge-island' +
        (mini ? ' miniature' : '') +
        (travelling !== null ? ' entering' : '') +
        (returning != null ? ' returning' : '')
      }
      data-travel={travelling ?? undefined}
    >
      <Island />
      <div className="cutaway">
        <svg
          viewBox="0 0 800 58"
          className="roofline"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M30 49V27h28v22m56 0V8h16v41m5 0V18h12v31"
            fill="#5b5a55"
            stroke="#303e40"
            strokeWidth="3"
          />
          <path
            d="M348 48q4-33 45-33t47 33"
            fill="#87aa9c"
            stroke="#31484b"
            strokeWidth="4"
          />
          <path
            d="M393 15v32m-26-26 5 27m45-27-5 27"
            stroke="#496c6a"
            strokeWidth="3"
          />
          <path
            d="M680 48l10-32 13 32m-17-16h13m-23-21q1 25 26 10Z"
            fill="#a79c79"
            stroke="#33494c"
            strokeWidth="3"
          />
          <path d="M690 18l5-12" stroke="#33494c" strokeWidth="3" />
          <circle cx="695" cy="5" r="3" fill="#ffd277" />
          <path
            d="M0 56l28-13h743l29 13Z"
            fill="#ad7456"
            stroke="#514446"
            strokeWidth="3"
          />
        </svg>
        <ol
          className="floor-grid"
          aria-label={message(englishCopy.forgeLabRoomsFromRoofToBasement)}
        >
          {awakeningLab.map((l, i) => {
            const stars = progress[l.id] ?? 0,
              state = stars
                ? 'repaired'
                : openRooms || !i || progress[awakeningLab[i - 1]!.id]
                  ? 'next'
                  : 'locked',
              system = lessons[i]!.system;
            const inner = (
              <>
                <canvas
                  className="machine-window"
                  width="160"
                  height="65"
                  aria-hidden="true"
                />
                {mini ? (
                  <strong>{display(system)}</strong>
                ) : (
                  <>
                    <StopBadge
                      number={i + 1}
                      locked={state === 'locked'}
                      boss={!!l.boss}
                      active={i === next}
                      look={look}
                    />
                    {stars > 0 && <Stars count={stars} />}
                  </>
                )}
              </>
            );
            return (
              <li
                data-level={l.id}
                data-state={state === 'next' && i !== next ? 'open' : state}
                data-next={i === next}
                key={l.id}
                className={
                  (l.boss ? 'core-room ' : '') +
                  (returning === i ? 'just-lit' : '')
                }
                style={{ '--floor': Math.floor(i / 4) } as CSSProperties}
              >
                {mini ? (
                  <div className="room-door">{inner}</div>
                ) : (
                  <button
                    className="room-door"
                    aria-label={stopName(
                      l,
                      stars
                        ? menu.done
                        : state === 'locked'
                          ? menu.locked
                          : i === next
                            ? menu.next
                            : menu.open,
                    )}
                    aria-current={i === next ? 'step' : undefined}
                    aria-disabled={state === 'locked'}
                    onClick={(e) => visit(i, e.currentTarget)}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {travelling !== null && (
        <div className="walk-bolt">
          <BoltPortrait mood="happy" look={look} />
        </div>
      )}
    </div>
  );
}
export default Building;
