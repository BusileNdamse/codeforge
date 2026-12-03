/** Keep an explicit confirmation step on browsers without modal dialog support. */
export function confirmAction(
  dialog: HTMLDialogElement | null,
  question: string,
  accept: () => void,
) {
  if (typeof dialog?.showModal === 'function') dialog.showModal();
  else if (window.confirm(question)) accept();
}
