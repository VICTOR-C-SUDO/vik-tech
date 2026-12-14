// Maps native scroll position to journey progress t (0..1), exact at each stop even when sections differ in height.
export function initScroll(stops) {
  let tops = [], target = 0, pct = 0;
  const measure = () => { tops = stops.map(s => s.offsetTop); read(); };
  function read() {
    const y = scrollY, last = stops.length - 1;
    let i = tops.findIndex((v, k) => k === last || y < tops[k + 1]);
    const f = i < last ? Math.min(1, Math.max(0, (y - tops[i]) / (tops[i + 1] - tops[i]))) : 0;
    target = (i + f) / last;
    pct = Math.round(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100);
  }
  if (window.gsap && window.ScrollTrigger) { // GSAP ScrollTrigger reports scroll progress for the whole page
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: read, onRefresh: measure });
  } else addEventListener('scroll', read, { passive: true });
  addEventListener('resize', measure);
  measure();
  return { get target() { return target; }, get percent() { return pct; }, measure,
    go: i => stops[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) };
}
