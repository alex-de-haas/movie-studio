/* Shared presentation helper. No campaign state or artwork files are modified. */
'use strict';
window.CardArtTreatment = (() => {
  let mode = new URLSearchParams(location.search).get('art') === 'framed' ? 'framed' : 'full';
  let artworkOnly = false;
  document.body.dataset.artTreatment = mode;

  function draw(ctx, image, height, options) {
    ctx.save();
    ctx.beginPath();ctx.roundRect(0, 0, 260, height, 10);ctx.clip();
    ctx.fillStyle = '#17252e';ctx.fillRect(0, 0, 260, height);
    if (image?.complete && image.naturalWidth) {
      const imageHeight = 260 * image.naturalHeight / image.naturalWidth;
      ctx.drawImage(image, 0, 0, 260, imageHeight);
      // Blend the image's bottom edge into the short information footer.
      const seam = ctx.createLinearGradient(0, imageHeight - 18, 0, imageHeight);
      seam.addColorStop(0, '#17252e00');seam.addColorStop(1, '#17252e');
      ctx.fillStyle = seam;ctx.fillRect(0, imageHeight - 18, 260, 18);
    }
    if (!artworkOnly) {
      const top = ctx.createLinearGradient(0, 0, 0, 95);
      top.addColorStop(0, '#101b27c9');top.addColorStop(.55, '#101b2766');top.addColorStop(1, '#101b2700');
      ctx.fillStyle = top;ctx.fillRect(0, 0, 260, 95);
      const bottom = ctx.createLinearGradient(0, height * .50, 0, height);
      bottom.addColorStop(0, '#101d2900');bottom.addColorStop(.29, '#101d2944');
      bottom.addColorStop(.49, '#101d29c4');bottom.addColorStop(.76, '#101d29f2');bottom.addColorStop(1, '#101d29');
      ctx.fillStyle = bottom;ctx.fillRect(0, height * .50, 260, height * .50);
      ctx.strokeStyle = '#dce5e733';ctx.lineWidth = .6;
      for (const y of options.story ? [height * .852, height * .929] : [338, 377]) {
        ctx.beginPath();ctx.moveTo(21, y);ctx.lineTo(239, y);ctx.stroke();
      }
      // Narrative-role symbols are independent of collectible rarity.
      if (options.story) {
        ctx.fillStyle = '#12232ad9';ctx.beginPath();ctx.arc(30, 28, 12, 0, Math.PI * 2);ctx.fill();
        ctx.fillStyle = '#f2e6cf';ctx.font = '18px Georgia';
        ctx.textAlign = 'center';ctx.textBaseline = 'middle';ctx.fillText(options.symbol, 30, 28);
      }
    }
    ctx.restore();
    ctx.save();
    const edge = ctx.createLinearGradient(0, 0, 260, height);
    edge.addColorStop(0, options.light || options.edge);
    edge.addColorStop(.35, options.edge);
    edge.addColorStop(.7, options.light || options.edge);
    edge.addColorStop(1, options.edge);
    ctx.strokeStyle = edge;ctx.lineWidth = options.story ? 1.5 : 6;
    const inset = options.story ? 1.5 : 3;
    ctx.beginPath();ctx.roundRect(inset, inset, 260 - inset * 2, height - inset * 2, 9);ctx.stroke();
    ctx.restore();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const controls = document.createElement('section');
    controls.className = 'art-controls';controls.setAttribute('aria-label', 'Compare card artwork');
    controls.innerHTML = '<span class="art-controls-title">Card treatment</span><div class="art-switch" role="group" aria-label="Artwork layout"><button type="button" data-art-mode="full">Full artwork</button><button type="button" data-art-mode="framed">Printed frame</button></div><p class="treatment-note">Full-width illustration, softly shaded captions.</p><label class="art-only"><input type="checkbox" id="art-only">Show artwork only</label>';
    document.querySelector('.workspace').prepend(controls);
    const checkbox = controls.querySelector('input');
    function sync() {
      document.body.dataset.artTreatment = mode;document.body.dataset.artOnly = String(artworkOnly);
      controls.querySelectorAll('[data-art-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.artMode === mode)));
      checkbox.checked = artworkOnly;checkbox.disabled = mode !== 'full';
      window.dispatchEvent(new CustomEvent('study-artwork-change', { detail: { mode } }));
      controls.querySelector('.treatment-note').textContent = mode === 'full' ? 'Full-width illustration, softly shaded captions.' : 'Original inset artwork and printed information panel.';
      document.querySelectorAll('a[href]').forEach(link => {
        const url = new URL(link.getAttribute('href'), location.href);
        if (url.origin === location.origin && /\/(collectible-card-study|story-card-study)\.html$/.test(url.pathname)) {
          url.searchParams.set('art', mode);link.href = url.href;
        }
      });
      if (typeof window.renderCards === 'function') window.renderCards();else window.drawAll();
    }
    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-art-mode]');
      if (!button) return;mode = button.dataset.artMode;artworkOnly = false;sync();
    });
    checkbox.addEventListener('change', () => {artworkOnly = checkbox.checked;sync();});
    sync();
  });
  return { isFull: () => mode === 'full', draw };
})();
