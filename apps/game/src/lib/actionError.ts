export function actionError(error: unknown): string {
  console.error('CodeForge action failed.', error);
  return 'Something went wrong. Please try again.';
}
