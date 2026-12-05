import { writtenDate } from './writtenDate';
export const build = import.meta.env.VITE_BUILD as {
  version: string;
  sha: string;
  date: string;
};
export const buildLabel = () =>
  [build.version, build.sha, writtenDate(new Date(build.date))].join(' · ');

// Feedback saved before Step 10.1 included the build timestamp in its display label.
export function writtenFeedbackBuild(label: string) {
  return label.replace(
    / · (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)$/,
    (match: string, iso: string) => {
      const date = new Date(iso);
      return Number.isNaN(date.getTime()) ? match : ' · ' + writtenDate(date);
    },
  );
}
