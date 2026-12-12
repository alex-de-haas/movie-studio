const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function remainingDays(days) {
  if (days === null || days === undefined) return 'Paused';
  const count = Math.max(0, Math.ceil(days));
  return `${count} ${count === 1 ? 'day' : 'days'}`;
}

// Identical reading order on paper, film, ticket and blueprint project cards.
export function projectProgress({label, detail, progress, days, name = label}) {
  const value = Math.max(0, Math.min(100, Number(progress) || 0));
  return `<span class="project-progress"><span class="project-progress-heading"><span>${escape(label)}</span><b>${Math.floor(value)}%</b></span><progress max="100" value="${value}" aria-label="${escape(name)} progress"></progress><span class="project-progress-meta"><span>${escape(detail)}</span><span class="project-progress-days">${remainingDays(days)}${days == null ? '' : ' left'}</span></span></span>`;
}
