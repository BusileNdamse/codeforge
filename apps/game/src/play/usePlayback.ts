import { useCallback, useEffect, useRef, useState } from 'react';
import type { Timeline } from '@codeforge/runner';
import {
  frameDuration,
  initialPlayback,
  playback,
  type Control,
} from './playback';

// Keep fractional progress in unscaled milliseconds so pausing or changing speed
// doesn't restart a move. One animation callback can cross several zero-time frames.
export class CanvasClock {
  private fraction = 1;
  private listener: (() => void) | null = null;
  get progress() {
    return this.fraction;
  }
  setProgress(value: number, paint = false) {
    this.fraction = value;
    if (paint) this.listener?.();
  }
  subscribe(listener: () => void) {
    this.listener = listener;
    return () => {
      if (this.listener === listener) this.listener = null;
    };
  }
}
// The campaign canvas can draw a fractional hop without rendering the editor again.
export function usePlayback(timeline: Timeline | null, animateCanvas = false) {
  const [canvasClock] = useState(() => new CanvasClock());
  const clock = useRef({
    state: initialPlayback,
    elapsed: 0,
    last: 0,
    leadIn: 0,
  });
  const [view, setView] = useState({ state: initialPlayback, progress: 1 });
  const send = useCallback(
    (action: Control, run = timeline, leadIn = 0) => {
      const c = clock.current;
      const next = playback(c.state, action, run?.frames ?? []);
      if (
        action.type !== 'SET_SPEED' &&
        action.type !== 'PAUSE' &&
        !(action.type === 'PLAY' && c.state.status === 'paused')
      )
        c.elapsed = 0;
      if (next.status === 'playing' && c.state.status !== 'playing')
        c.last = performance.now();
      if (action.type === 'PLAY') c.leadIn = leadIn;
      c.state = next;
      const frame = run?.frames[next.frameIndex];
      const duration = frame && frameDuration(frame, 1);
      // A sought or stepped snapshot is already complete.
      if (
        action.type === 'SEEK' ||
        action.type === 'STEP_BACK' ||
        action.type === 'STEP_FORWARD'
      )
        c.elapsed = duration ?? 0;
      canvasClock.setProgress(duration ? Math.min(1, c.elapsed / duration) : 1);
      setView({ state: next, progress: canvasClock.progress });
    },
    [timeline, canvasClock],
  );
  useEffect(() => {
    if (view.state.status !== 'playing' || !timeline) return;
    let handle: number;
    function tick(now: number) {
      const c = clock.current;
      if (c.state.status !== 'playing' || !timeline) return;
      const previousState = c.state;
      const delta = Math.max(0, now - c.last);
      c.last = now;
      const waiting = Math.min(c.leadIn, delta);
      c.leadIn -= waiting;
      if (c.leadIn > 0) {
        canvasClock.setProgress(0, true);
        handle = requestAnimationFrame(tick);
        return;
      }
      c.elapsed += (delta - waiting) * c.state.speed;
      let duration = frameDuration(timeline.frames[c.state.frameIndex]!, 1);
      while (c.state.status === 'playing' && c.elapsed >= duration) {
        c.elapsed -= duration;
        c.state = playback(c.state, { type: 'ADVANCE' }, timeline.frames);
        duration = frameDuration(timeline.frames[c.state.frameIndex]!, 1);
      }
      const sameFrame = animateCanvas && c.state === previousState;
      canvasClock.setProgress(duration ? c.elapsed / duration : 1, sameFrame);
      if (!sameFrame)
        setView({ state: c.state, progress: canvasClock.progress });
      if (c.state.status === 'playing') handle = requestAnimationFrame(tick);
    }
    function visibilityChanged() {
      cancelAnimationFrame(handle);
      if (!document.hidden) {
        clock.current.last = performance.now();
        handle = requestAnimationFrame(tick);
      }
    }
    if (!document.hidden) handle = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      cancelAnimationFrame(handle);
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [timeline, view.state.status, animateCanvas, canvasClock]);
  return { ...view, send, canvasClock };
}
