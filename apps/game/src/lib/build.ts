export const build = import.meta.env.VITE_BUILD as {
  version: string;
  sha: string;
  date: string;
};
export const buildLabel = () =>
  [build.version, build.sha, build.date].join(' · ');
