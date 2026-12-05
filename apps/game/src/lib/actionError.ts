import englishCopy from '../i18n/english/Common.json';
import { message } from '../i18n/messages';
export function actionError(error: unknown): string {
  console.error('CodeForge action failed.', error);
  return message(englishCopy.actionError);
}
