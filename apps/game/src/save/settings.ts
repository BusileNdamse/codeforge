export const openingVersion = 1;
export interface Settings {
  music: number;
  codeVisible: boolean;
  muted: boolean;
  effects: number;
  voice: number;
  openingVersion: number;
}
export const defaults: Settings = {
  music: 0.5,
  codeVisible: false,
  muted: false,
  effects: 0.8,
  voice: 0.7,
  openingVersion: 0,
};
