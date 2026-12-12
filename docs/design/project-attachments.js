// Keep each project's decorative choices stable through rerenders and staffing changes.
const treatments = new Map();
const colors = ['#d9bb78', '#be8569', '#b8c8cf', '#88af9b', '#a88499', '#8caac5'];
const selector = '.rd-attached-engineer, .micro-person';

export function decorateProjectAttachments(root) {
  if (!root) return;
  for (const card of root.querySelectorAll(selector)) {
    const project = card.closest('.film, .rd-project');
    if (!project) continue;
    const name = project.dataset.researchId || project.querySelector('h3')?.textContent || project.getAttribute('aria-label');
    const index = [...project.querySelectorAll(selector)].indexOf(card);
    const key = `${name}:${index}`;
    if (!treatments.has(key)) {
      treatments.set(key, {
        angle: (5 + Math.floor(Math.random() * 6)) * (Math.random() < .5 ? -1 : 1),
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    const {angle, color} = treatments.get(key);
    card.classList.add('clipped-project-card');
    card.style.setProperty('--attachment-angle', `${angle}deg`);
    card.style.setProperty('--paperclip-color', color);
  }
}
