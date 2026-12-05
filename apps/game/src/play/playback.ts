import type { Frame } from '@codeforge/runner';
export const speeds = [0.5, 1, 2, 4] as const;
export type Speed = (typeof speeds)[number];
export interface Playback {
  status: 'idle' | 'playing' | 'paused' | 'finished';
  frameIndex: number;
  speed: Speed;
}
export const initialPlayback: Playback = {
  status: 'idle',
  frameIndex: 0,
  speed: 1,
};
export type Control =
  | {
      type:
        'PLAY' | 'PAUSE' | 'STEP_FORWARD' | 'STEP_BACK' | 'RESET' | 'ADVANCE';
    }
  | { type: 'SEEK'; index: number }
  | { type: 'SET_SPEED'; speed: Speed };
export function playback(
  state: Playback,
  action: Control,
  frames: readonly Frame[],
): Playback {
  const last = frames.length - 1;
  const at = (index: number, status: Playback['status']): Playback => ({
    ...state,
    frameIndex: index,
    status: index === last ? 'finished' : status,
  });
  switch (action.type) {
    case 'RESET':
      return { ...initialPlayback, speed: state.speed };
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'PAUSE':
      return state.status === 'playing'
        ? { ...state, status: 'paused' }
        : state;
    case 'PLAY':
      return last < 0
        ? state
        : at(state.status === 'finished' ? 0 : state.frameIndex, 'playing');
    case 'SEEK':
      return last < 0
        ? state
        : at(
            Math.min(last, Math.max(0, Math.trunc(action.index) || 0)),
            'paused',
          );
    case 'ADVANCE':
      return state.status === 'playing'
        ? at(Math.min(state.frameIndex + 1, last), 'playing')
        : state;
    case 'STEP_FORWARD':
    case 'STEP_BACK': {
      if (last < 0) return state;
      const direction = action.type === 'STEP_FORWARD' ? 1 : -1;
      let index = state.frameIndex;
      while (index + direction >= 0 && index + direction <= last) {
        index += direction;
        if (
          frames[index]!.kind === 'statement' ||
          frames[index]!.kind === 'end'
        )
          break;
      }
      return at(index, 'paused');
    }
  }
}
const durations = {
  move_forward: 400,
  turn_left: 250,
  turn_right: 250,
  pick_up: 300,
  drop: 300,
  wave: 600,
};
export function frameDuration(frame: Frame, speed: Speed): number {
  if (frame.transition) return 650 / speed;
  if (frame.kind === 'action')
    return (frame.state.failure ? 800 : durations[frame.action]) / speed;
  return frame.kind === 'query' ? 200 / speed : 0;
}
