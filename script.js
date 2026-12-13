const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
$("#year").textContent = new Date().getFullYear();

// Theme
const toggle = $("#theme-toggle");
const setTheme = light => {
  document.body.classList.toggle("light-mode", light);
  toggle.querySelector("i").className = "fa-solid " + (light ? "fa-sun" : "fa-moon");
};
try { setTheme(localStorage.getItem("theme") === "light"); } catch {}
toggle.onclick = () => {
  const light = !document.body.classList.contains("light-mode");
  setTheme(light);
  try { localStorage.setItem("theme", light ? "light" : "dark"); } catch {}
};

// Mobile menu
const menu = $(".menu-btn"), links = $(".nav-links");
const setMenu = open => { links.classList.toggle("show", open); menu.setAttribute("aria-expanded", open); };
menu.onclick = () => setMenu(!links.classList.contains("show"));
links.onclick = () => setMenu(false);
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

// Reveal, skill bars, counters
const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
  if (!isIntersecting) return;
  seen.unobserve(el);
  el.classList.add("reveal-visible");
  if (el.dataset.progress) el.style.width = el.dataset.progress + "%";
  if (el.dataset.count && !calm) {
    let n = 0;
    el.textContent = 0;
    const t = setInterval(() => { el.textContent = ++n; if (n >= +el.dataset.count) clearInterval(t); }, 150);
  }
}), { threshold: 0.1 });
$$(".reveal, .skill-progress, [data-count]").forEach(el => seen.observe(el));

// Back to top
const top_ = $("#backToTop");
addEventListener("scroll", () => top_.classList.toggle("show", scrollY > 400), { passive: true });
top_.onclick = () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });

// Contact form to WhatsApp
$("#contact-form")?.addEventListener("submit", e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const text = `Hello Viktor,\n\nI found your portfolio website and would like to contact you.\n\nName: ${v("name")}\nEmail: ${v("email")}\nSubject: ${v("subject")}\nMessage: ${v("message")}`;
  open("https://wa.me/2349076494022?text=" + encodeURIComponent(text), "_blank");
});

// Pointer effects
if (fine && !calm) {
  addEventListener("pointermove", e => {
    document.body.style.setProperty("--mx", e.clientX + "px");
    document.body.style.setProperty("--my", e.clientY + "px");
  });
  $$(".card, .card1, .service-card").forEach(c => c.onpointermove = e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--x", e.clientX - r.left + "px");
    c.style.setProperty("--y", e.clientY - r.top + "px");
  });
  $$(".btn, .services-btn, .about-hero-btn, .send-btn").forEach(b => {
    b.onpointermove = e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    };
    b.onpointerleave = () => b.style.translate = "";
  });
  $$(".project-card").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      c.style.transform = `perspective(1400px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 3}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 3}deg)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
}

// Hero constellation
const canvas = $("#net");
if (canvas && !calm) {
  const ctx = canvas.getContext("2d");
  const dots = Array.from({ length: 45 }, () => [Math.random(), Math.random(), Math.random() - 0.5, Math.random() - 0.5]);
  (function draw() {
    const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
    ctx.fillStyle = "#a855f7";
    dots.forEach((d, i) => {
      d[0] = (d[0] + d[2] / 3000 + 1) % 1;
      d[1] = (d[1] + d[3] / 3000 + 1) % 1;
      ctx.fillRect(d[0] * w, d[1] * h, 2, 2);
      dots.slice(i + 1).forEach(o => {
        const x = (d[0] - o[0]) * w, y = (d[1] - o[1]) * h;
        if (Math.hypot(x, y) < 120) {
          ctx.strokeStyle = "#a855f733";
          ctx.beginPath(); ctx.moveTo(d[0] * w, d[1] * h); ctx.lineTo(o[0] * w, o[1] * h); ctx.stroke();
        }
      });
    });
    requestAnimationFrame(draw);
  })();
}
