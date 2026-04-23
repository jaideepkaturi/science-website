// Tweaks: palette + density. Syncs via localStorage and EDITMODE block.
(function () {
  const root = document.documentElement;
  const STORAGE = 'fr_tweaks_v1';

  // Defaults — also mirrored in EDITMODE block of each page
  const defaults = { palette: 'warm', density: 'medium' };

  function load() {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE) || '{}') }; }
    catch { return defaults; }
  }
  function save(s) { localStorage.setItem(STORAGE, JSON.stringify(s)); }

  const state = load();
  apply(state);

  function apply(s) {
    if (s.palette === 'warm') root.removeAttribute('data-palette');
    else root.setAttribute('data-palette', s.palette);
    if (s.density === 'medium') root.removeAttribute('data-density');
    else root.setAttribute('data-density', s.density);
  }

  // Build panel
  const panel = document.createElement('div');
  panel.className = 'tweaks-panel';
  panel.innerHTML = `
    <h5>Tweaks</h5>
    <div class="tweaks-section">
      <div class="eyebrow" style="font-size:9px;color:var(--fg-dim);letter-spacing:.14em">Palette</div>
      <div class="tweaks-row swatch-row">
        <button class="swatch" data-p="warm" style="background:linear-gradient(90deg,#14120f 0 33%,#b85a2b 33% 66%,#e8e3d8 66%)"><span>warm</span></button>
        <button class="swatch" data-p="cool" style="background:linear-gradient(90deg,#0a0f14 0 33%,#5fa8d8 33% 66%,#e6ebf0 66%)"><span>cool</span></button>
        <button class="swatch" data-p="cream" style="background:linear-gradient(90deg,#f3eee4 0 33%,#b85a2b 33% 66%,#14120f 66%)"><span>cream</span></button>
      </div>
    </div>
    <div class="tweaks-section" style="margin-top:12px">
      <div class="eyebrow" style="font-size:9px;color:var(--fg-dim);letter-spacing:.14em">Density</div>
      <div class="tweaks-row">
        <button data-d="tight">Tight</button>
        <button data-d="medium">Medium</button>
        <button data-d="spacious">Spacious</button>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  function refresh() {
    panel.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === state.palette));
    panel.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === state.density));
  }
  refresh();

  panel.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
    state.palette = b.dataset.p;
    apply(state); save(state); refresh();
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { palette: state.palette } }, '*');
  }));
  panel.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
    state.density = b.dataset.d;
    apply(state); save(state); refresh();
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { density: state.density } }, '*');
  }));

  // Edit mode handshake
  window.addEventListener('message', (e) => {
    if (!e.data || !e.data.type) return;
    if (e.data.type === '__activate_edit_mode') panel.classList.add('open');
    if (e.data.type === '__deactivate_edit_mode') panel.classList.remove('open');
  });
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');

  // Reveal-on-scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Solidify nav on scroll
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('solid', window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
