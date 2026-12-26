window.SX_CONFIG = {
  "name": "Crimson 3D Product Launch Site",
  "accent": "#e11d48",
  "cta": "Get started",
  "slug": "launch3d",
  "is3D": true
};
const FEATURES = [
  { tag: '01 / CORE', title: 'Procedural depth', body: 'Real-time geometry, lighting and motion rendered locally in your browser.' },
  { tag: '02 / MOTION', title: 'Pointer parallax', body: 'The scene responds to your cursor with damped inertial choreography.' },
  { tag: '03 / SYSTEM', title: 'Zero dependencies', body: 'No CDN, no package install, no external runtime — every file ships with the app.' },
  { tag: '04 / INTERFACE', title: 'Responsive HUD', body: 'Adaptive typography and glass panels tuned for desktop and mobile.' },
  { tag: '05 / CONTROL', title: 'Interactive details', body: 'Click any capability card to inspect its specification.' },
  { tag: '06 / PRIVACY', title: 'Local by design', body: 'Nothing leaves the machine; preferences persist in browser storage.' }
];
const CARDS = document.getElementById('feature-grid');
if (CARDS) {
  CARDS.innerHTML = FEATURES.map((f, i) => '<article class="card reveal" data-feature="' + i + '"><small>' + f.tag + '</small><h3>' + f.title + '</h3><p>' + f.body + '</p></article>').join('');
  CARDS.addEventListener('click', (e) => {
    const card = e.target.closest('[data-feature]'); if (!card) return;
    const f = FEATURES[Number(card.dataset.feature)];
    document.getElementById('detail-title').textContent = f.title;
    document.getElementById('detail-body').textContent = f.body;
    document.getElementById('detail-modal').classList.add('open');
  });
}
const closeModal = document.getElementById('close-modal');
if (closeModal) closeModal.onclick = () => document.getElementById('detail-modal').classList.remove('open');
const lead = document.getElementById('lead-form');
if (lead) lead.onsubmit = (e) => { e.preventDefault(); document.getElementById('lead-note').textContent = 'Saved locally. Welcome to ' + window.SX_CONFIG.name + '.'; };
if (window.SX_CONFIG.is3D && window.SX3D) {
  const canvas = document.getElementById('scene');
  if (canvas) window.SX3D.mount(canvas, { accent: window.SX_CONFIG.accent });
}
const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('in'); }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
