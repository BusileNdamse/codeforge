import { writtenDate } from './writtenDate';
export const build = import.meta.env.VITE_BUILD as {
  version: string;
  sha: string;
  date: string;
};
export const buildLabel = () =>
  [build.version, build.sha, writtenDate(new Date(build.date))].join(' · ');
