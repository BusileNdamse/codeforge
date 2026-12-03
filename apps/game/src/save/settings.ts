export interface Settings {
  muted: boolean;
  effects: number;
  voice: number;
  seenOpening: boolean;
}
export const defaults: Settings = {
  muted: false,
  effects: 0.55,
  voice: 0.4,
  seenOpening: false,
};
