const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
export function initUI(stops, scroll, logoMat, calm) {
  const dots = [...document.querySelectorAll('.hud-dots button')], fill = document.getElementById('hudFill'),
    pct = document.getElementById('hudPct'), fin = document.getElementById('final');
  let active = 0;
  dots.forEach((d, i) => d.onclick = () => scroll.go(i));
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (n) { e.preventDefault(); scroll.go(Math.min(stops.length - 1, Math.max(0, active + n))); }
  });
  return function update(t, percent) {
    const pos = t * (stops.length - 1); active = Math.round(pos);
    dots.forEach((d, i) => { d.classList.toggle('on', i === active); d.ariaCurrent = i === active ? 'step' : null; });
    fill.style.width = percent + '%'; pct.textContent = percent + '%';
    stops.forEach((s, i) => s.style.setProperty('--o', calm ? 1 : clamp(1.9 - 2 * Math.abs(pos - i))));
    // Match cut: the 3D logo crossfades into the identical logo on a clean dark page.
    const f = clamp(pos - (stops.length - 2)), k = smooth(0.7, 1, f);
    logoMat.opacity = 1 - k; fin.style.opacity = k; fin.classList.toggle('live', k > 0.95); fin.classList.toggle('done', f > 0.97);
  };
}
