import type { MouseEvent } from 'react';

/** Reverse-face content turns the card back; embedded controls keep their own action. */
export function reverseCardClick(event: MouseEvent<HTMLElement>, showFront: () => void) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  if (event.target.closest('button, a, input, select, textarea, label, summary, [role="button"], [role="link"], [contenteditable="true"]')) return;
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && selection.anchorNode && event.currentTarget.contains(selection.anchorNode)) return;
  showFront();
}
