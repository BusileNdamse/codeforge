import { pseudo } from './pseudo';
export { pseudo } from './pseudo';
import { defaults, type Language, type Settings } from '../save/settings';
import coverage from './coverage.json';
export { coverage };
export const languageNames = {
  en: 'English',
  xh: 'isiXhosa',
  af: 'Afrikaans',
  'en-XA': 'Pseudo-English',
};
export const preview = import.meta.env.DEV || import.meta.env.MODE === 'test';
export function available(
  locale: Language,
  canyonUnlocked = false,
  groveUnlocked = false,
  factoryUnlocked = false,
) {
  return locale === 'en-XA'
    ? preview
    : coverage[locale].P1 === 100 &&
        (!canyonUnlocked || coverage[locale].Canyon === 100) &&
        (!groveUnlocked || coverage[locale].Grove === 100) &&
        (!factoryUnlocked || coverage[locale].P2 === 100);
}
let locale: Language = 'en',
  robot = defaults.robotName;
let translations: Readonly<Record<string, string>> = {};
export function presentation() {
  return { locale, robot };
}
let currentRequest = 0;
export async function applyPresentation(
  prefs: Settings,
  canyonUnlocked = false,
  groveUnlocked = false,
  factoryUnlocked = false,
) {
  const generation = ++currentRequest;
  const request = preview
    ? new URLSearchParams(location.search).get('previewLanguage')
    : null;
  const next =
    request === 'xh' || request === 'af' || request === 'en-XA'
      ? request
      : available(prefs.locale, canyonUnlocked, groveUnlocked, factoryUnlocked)
        ? prefs.locale
        : 'en';
  const table =
    next === 'af'
      ? (await import('./locales/af.json')).default
      : next === 'xh'
        ? (await import('./locales/xh.json')).default
        : {};
  if (currentRequest !== generation) return;
  translations = table;
  locale = next;
  robot = prefs.robotName;
  document.documentElement.dataset.readAloud = String(prefs.readAloud);
  document.documentElement.lang = locale;
  document.documentElement.dataset.textSize = prefs.textSize;
  document.documentElement.dataset.easyRead = String(prefs.easyRead);
}
export function message(
  english: string,
  values: Record<string, string | number | null | undefined | boolean> = {},
) {
  if (
    !english ||
    !/[a-zA-Z{]/.test(english) ||
    /^\[.*\]$/s.test(english) ||
    /^\s*(?:[a-z_]+\(\)|for \w+ in range\(\d+\):)\s*$/.test(english)
  )
    return english;
  const template = english;
  const translated =
    locale === 'en-XA' && preview
      ? pseudo(template)
      : Object.prototype.hasOwnProperty.call(translations, template)
        ? (translations[template] ?? template)
        : template;
  return translated.replace(/\{(\w+)\}/g, (match, key: string) =>
    String(values[key] ?? (key === 'robot' ? robot : match)),
  );
}
export function quantity(count: number, one: string, other: string) {
  return message(count === 1 ? one : other, { count });
}

export function display<T extends string | number | null | undefined>(
  value: T,
) {
  return typeof value === 'string' ? message(value) : value;
}
