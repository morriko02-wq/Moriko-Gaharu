const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
  fine = matchMedia("(pointer: fine)").matches;
window.lucide?.createIcons();
const video = $("video");
calm ? video.pause() : video.play().catch(() => {});

// Fit the giant name to the screen
function fit() {
  const h = $("#name"),
    phone = innerWidth <= 640;
  h.style.fontSize = "100px";
  const spans = $$("#name span"),
    r = document.createRange();
  const width = (el) => {
    r.selectNodeContents(el);
    return r.getBoundingClientRect().width;
  };
  const w = phone ? Math.max(...spans.map(width)) : width(h);
  h.style.fontSize = (100 * innerWidth * 0.94) / w + "px";
}
document.fonts.ready.then(fit);
addEventListener("resize", fit);
fit();

// Lens that reveals the alter ego
const lens = $("#lens");
let over = false,
  radius = 0,
  px = 0,
  py = 0;
const aim = (e) => {
  const b = lens.getBoundingClientRect();
  px = e.clientX - b.left;
  py = e.clientY - b.top;
  over = true;
};
lens.addEventListener("pointermove", aim);
lens.addEventListener("pointerdown", aim);
["pointerleave", "pointerup", "pointercancel"].forEach((n) =>
  lens.addEventListener(n, (e) => {
    if (n === "pointerleave" || e.pointerType !== "mouse") over = false;
  }),
);

// Cursor, spotlight, card glow
document.documentElement.classList.toggle("fine", fine);
let mx = innerWidth / 2,
  my = innerHeight / 2,
  cx = mx,
  cy = my;
addEventListener("pointermove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  $("#cur").classList.toggle(
    "hot",
    !!e.target.closest("a,button,.card,.id,#lens"),
  );
  const c = e.target.closest(".card");
  if (c) {
    const b = c.getBoundingClientRect();
    c.style.setProperty("--x", mx - b.left + "px");
    c.style.setProperty("--y", my - b.top + "px");
  }
  const hero = $(".hero").getBoundingClientRect(),
    s = $(".shade").style;
  s.setProperty("--x", mx + "px");
  s.setProperty("--y", my - hero.top + "px");
});

// Particles and animation loop
const cv = $("#dust"),
  g = cv.getContext("2d");
const dots = Array.from({ length: innerWidth < 640 ? 30 : 70 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 1.8 + 0.4,
  v: Math.random() * 0.0005 + 0.0001,
}));
let seen = true;
new IntersectionObserver((e) => {
  seen = e[0].isIntersecting;
}).observe(cv);
(function tick() {
  cx += (mx - cx) * (calm ? 1 : 0.2);
  cy += (my - cy) * (calm ? 1 : 0.2);
  $("#cur").style.transform = `translate(${cx}px,${cy}px)`;
  radius += ((over ? lens.clientWidth * 0.19 : 0) - radius) * (calm ? 1 : 0.15);
  lens.style.setProperty("--mx", px + "px");
  lens.style.setProperty("--my", py + "px");
  lens.style.setProperty("--r", radius + "px");
  if (seen) {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#43D9FF";
    g.shadowColor = "#43D9FF";
    g.shadowBlur = 9;
    g.globalAlpha = 0.55;
    for (const d of dots) {
      if (!calm) d.y = (d.y - d.v + 1) % 1;
      g.beginPath();
      g.arc(d.x * w, d.y * h, d.r, 0, 7);
      g.fill();
    }
  }
  requestAnimationFrame(tick);
})();

// Modal
const modal = $("#modal");
$("#connect").onclick = () => modal.showModal();
$(".x").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      modal.close();
  }
};

// Language and theme
$$("[data-id]").forEach((el) => (el.dataset.en = el.textContent));
let lang = "en";
$("#lang").onclick = (e) => {
  lang = lang === "en" ? "id" : "en";
  $$("[data-id]").forEach((el) => (el.textContent = el.dataset[lang]));
  document.documentElement.lang = lang;
  e.target.textContent = lang.toUpperCase();
};
$("#theme").onclick = () => {
  const d = document.documentElement.dataset;
  d.theme = d.theme === "dark" ? "light" : "dark";
};

// Section reveal and active nav link
const show = new IntersectionObserver(
  (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
  { threshold: 0.15 },
);
$$(".reveal").forEach((s) => show.observe(s));
function spy() {
  const ids = ["home", "about", "expertise", "contact"];
  let on = ids
    .filter((i) => $("#" + i).getBoundingClientRect().top < innerHeight * 0.4)
    .pop();
  if (scrollY + innerHeight >= document.body.scrollHeight - 4) on = "contact";
  $$("nav a").forEach((a) => a.classList.toggle("on", a.hash === "#" + on));
}
addEventListener("scroll", spy, { passive: true });
spy();
