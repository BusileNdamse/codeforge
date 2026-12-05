import { newId } from '../lib/id';
// Session storage survives a reload and lets this tab recover its own unfinished visits.
let tab: string | undefined;
export function episodeOwner() {
  if (tab) return tab;
  const candidate = newId();
  try {
    tab = sessionStorage.getItem('codeforge-visit-owner') || candidate;
    sessionStorage.setItem('codeforge-visit-owner', tab);
  } catch {
    tab = candidate;
  }
  return tab;
}
export function newEpisode() {
  return episodeOwner() + ':' + newId();
}
