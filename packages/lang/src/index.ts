export const LANG_VERSION = '0.1.0';
// Diagnostics number source lines from one, including an empty final line.
export function countSourceLines(source: string): number {
  return source.split(/\r\n|\r|\n/u).length;
}
