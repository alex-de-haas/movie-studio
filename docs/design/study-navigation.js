/* Shared demo navigation. Isolated styles leave each study's artwork and UI intact. */
(() => {
  const studies = [
    ['studio-bureau.html', 'Production bureau'],
    ['collectible-card-study.html', 'Personnel cards'],
    ['story-card-study.html', 'Story cards'],
    ['screenplay-workshop.html', 'Writing room'],
    ['studio-board.html', 'Studio board'],
    ['building-card-study.html', 'Facility cards'],
    ['studio-lot.html', 'Studio grounds'],
  ];

  class StudyNavigation extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' });
      const current = location.pathname.split('/').pop();
      root.innerHTML = `
        <style>
          :host { display:block; color:#243d52; background:#f9faf6; font:13px/1.4 'Avenir Next',Avenir,'Segoe UI',sans-serif; }
          * { box-sizing:border-box; }
          .identity { height:48px; padding:0 32px; display:flex; align-items:center; justify-content:space-between; gap:24px; border-bottom:1px solid #e0e5df; }
          .brand { display:flex; align-items:center; gap:12px; white-space:nowrap; }
          .mark { width:27px; height:27px; display:grid; place-items:center; background:#243d52; color:#f9faf6; font:16px Georgia,serif; border-radius:3px; }
          strong { font-size:16px; font-weight:650; letter-spacing:-.4px; }
          .label { padding-left:14px; margin-left:2px; border-left:1px solid #cbd5d1; color:#536975; }
          .note { color:#536975; font-size:11px; }
          nav { padding:0 32px; border-bottom:1px solid #bdcbc7; }
          ul { display:flex; gap:8px; list-style:none; padding:0; margin:0; }
          a { display:flex; align-items:center; min-height:46px; padding:0 18px; border-bottom:3px solid transparent; color:#536975; text-decoration:none; white-space:nowrap; }
          a:hover { background:#edf2ed; color:#243d52; }
          a[aria-current='page'] { border-bottom-color:#387d85; background:#e7eeea; color:#243d52; font-weight:650; }
          a:focus-visible { outline:3px solid #387d85; outline-offset:-5px; }
          @media (max-width:1250px) { a { padding-inline:14px; } ul { gap:4px; } }
        </style>
        <div class="identity">
          <div class="brand"><span class="mark" aria-hidden="true">M</span><strong>MovieStudio</strong><span class="label">Design studies</span></div>
          <span class="note">Local previews · No campaign changes</span>
        </div>
        <nav aria-label="Design studies"><ul>${studies.map(([file, label]) =>
          `<li><a href="${file}" data-study="${file}"${file === current ? ' aria-current="page"' : ''}>${label}</a></li>`
        ).join('')}</ul></nav>`;
      this.syncArtwork = event => {
        const mode = event?.detail?.mode || new URLSearchParams(location.search).get('art');
        for (const link of root.querySelectorAll('a')) {
          link.setAttribute('href', `${link.dataset.study}?art=${mode === 'framed' ? 'framed' : 'full'}`);
        }
      };
      this.syncArtwork();
      window.addEventListener('study-artwork-change', this.syncArtwork);
    }

    disconnectedCallback() {
      window.removeEventListener('study-artwork-change', this.syncArtwork);
    }
  }

  customElements.define('study-navigation', StudyNavigation);
})();
