export const openingVersion = 1;
export const languages = ['en', 'xh', 'af', 'en-XA'] as const;
export type Language = (typeof languages)[number];
export const textSizes = ['normal', 'large', 'extra'] as const;
export function validRobotName(name: string) {
  return /^[\p{L} -]{1,12}$/u.test(name) && /\p{L}/u.test(name);
}
export interface Settings {
  locale: Language;
  robotName: string;
  readAloud: boolean;
  textSize: (typeof textSizes)[number];
  easyRead: boolean;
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
  locale: 'en',
  robotName: 'Bolt',
  readAloud: true,
  textSize: 'normal',
  easyRead: false,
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
