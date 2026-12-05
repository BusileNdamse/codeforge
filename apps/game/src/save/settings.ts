export const openingVersion = 1;
export interface Settings {
  quizOffered: boolean;
  inCanyon: boolean;
  journeySeen: boolean;
  music: number;
  codeVisible: boolean;
  predict: boolean;
  predictionOfferSeen: boolean;
  muted: boolean;
  effects: number;
  voice: number;
  openingVersion: number;
}
export const defaults: Settings = {
  quizOffered: false,
  inCanyon: false,
  journeySeen: false,
  music: 0.5,
  codeVisible: false,
  predict: false,
  predictionOfferSeen: false,
  muted: false,
  effects: 0.8,
  voice: 0.7,
  openingVersion: 0,
};
