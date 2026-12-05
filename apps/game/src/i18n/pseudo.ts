const accents: Record<string, string> = {
  a: 'á',
  e: 'ë',
  i: 'ï',
  o: 'ö',
  u: 'ü',
  A: 'Á',
  E: 'Ë',
  I: 'Ï',
  O: 'Ö',
  U: 'Ü',
};
export function pseudo(message: string) {
  const parts = message.split(
    /(for \w+ in range\((?:\d+|\{\w+\})\):|\b[a-z_]+\((?:\d+)?\)|\{\w+\})/g,
  );
  let totalLetters = 0,
    inserted = 0;
  const expanded = parts.map((part, index) =>
    index % 2
      ? part
      : part.replace(/[a-z]+/gi, (word) => {
          const accented = word.replace(/[aeiou]/gi, (c) => accents[c]!);
          totalLetters += word.length;
          const target = Math.ceil(totalLetters * 0.35);
          const suffix = accented.slice(-1).repeat(target - inserted);
          inserted = target;
          return accented + suffix;
        }),
  );
  return '[' + expanded.join('') + ']';
}
