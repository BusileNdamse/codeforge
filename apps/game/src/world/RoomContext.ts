import { createContext } from 'react';
import type { Room } from '@codeforge/content';
export interface RoomVisit {
  painter?: typeof import('./rooms').drawMachine | undefined;
  room: Room;
  lit: boolean;
  repairStart: number | null;
}
export const RoomContext = createContext<RoomVisit | null>(null);
export const repairDuration = (quiet: boolean) => (quiet ? 450 : 2400);
