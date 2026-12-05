import { defaults, type Language, type Settings } from '../save/settings';
import coverage from './coverage.json';
export { coverage };
export const languageNames = { en: 'English', xh: 'isiXhosa', af: 'Afrikaans', 'en-XA': 'Pseudo-English' };
export const preview = import.meta.env.DEV || import.meta.env.MODE === 'test';
export function available(locale: Language) {
  return locale === 'en-XA' ? preview : coverage[locale] >= 95;
}
let locale: Language = 'en', robot = defaults.robotName;
let translations: Readonly<Record<string,string>> = {};
export function presentation() { return { locale, robot }; }
export async function applyPresentation(prefs: Settings) {
  const next = available(prefs.locale) ? prefs.locale : 'en';
  const table = next === 'af' ? (await import('./locales/af.json')).default : next === 'xh' ? (await import('./locales/xh.json')).default : {};
  translations = table;
  locale = next;
  robot = prefs.robotName;
  document.documentElement.dataset.readAloud = String(prefs.readAloud);
  document.documentElement.lang = locale;
  document.documentElement.dataset.textSize = prefs.textSize;
  document.documentElement.dataset.easyRead = String(prefs.easyRead);
}
const accents: Record<string,string> = {a:'á', e:'ë', i:'ï', o:'ö', u:'ü', A:'Á', E:'Ë', I:'Ï', O:'Ö', U:'Ü'};
export function pseudo(message: string) {
  const parts = message.split(/(\{\w+\}|\b[a-z_]+\(\)|for \w+ in range\(\d+\):)/g);
  return '[' + parts.map((part,i) => i % 2 ? part : part.replace(/[a-z]+/gi, word => {
    const accented = word.replace(/[aeiou]/gi, c => accents[c]!);
    return accented + accented.slice(-1).repeat(Math.round(word.length * .35));
  })).join('') + ']';
}
export function message(english: string, values: Record<string,string|number> = {}) {
  if (!english || /^\[.*\]$/s.test(english) || /^\s*(?:[a-z_]+\(\)|for \w+ in range\(\d+\):)\s*$/.test(english)) return english;
  const template = english.replace(/\bBolt\b/g,'{robot}');
  const translated = locale === 'en-XA' && preview ? pseudo(template) : translations[template] || template;
  return translated.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? (key === 'robot' ? robot : match)));
}
export function quantity(count: number, one: string, other: string) {
  return message(count === 1 ? one : other, { count });
}
