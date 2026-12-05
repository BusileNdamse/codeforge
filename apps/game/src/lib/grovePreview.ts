// Preview mode must be selected at build time. A URL cannot unlock the pack.
export const grovePreview =
  import.meta.env.DEV ||
  import.meta.env.MODE === 'preview' ||
  import.meta.env.MODE === 'test';
