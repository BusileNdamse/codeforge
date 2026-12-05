const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

export function writtenDate(date: Date, locale?: string) {
  let month = months[date.getMonth()]!;
  try {
    month = new Intl.DateTimeFormat(locale, {
      month: 'long',
      calendar: 'gregory',
    }).format(date);
  } catch {
    // Some older WebViews have incomplete locale data.
  }
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}
