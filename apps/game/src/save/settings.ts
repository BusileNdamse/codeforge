export const openingVersion = 1;
export interface Settings {
  muted: boolean;
  effects: number;
  voice: number;
  openingVersion: number;
}
export const defaults: Settings = {
  muted: false,
  effects: 0.8,
  voice: 0.7,
  openingVersion: 0,
};
