(function () {
  "use strict";

  const L = window.LETTER;
  const MSGS = L.messages;
  const PHOTOS = (window.PHOTOS || []).slice();
  const PHOTO_DIR = "assets/photos/";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // small seeded random so the collage looks the same every visit
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const HEART_PATH =
    "M12 21C5.5 16.4 2.5 12.8 2.5 9.2 2.5 6.4 4.7 4.3 7.3 4.3c1.9 0 3.6 1.1 4.7 2.8 1.1-1.7 2.8-2.8 4.7-2.8 2.6 0 4.8 2.1 4.8 4.9 0 3.6-3 7.2-9.5 11.8z";
  const heartSVG = (fill, stroke = "none") =>
    `<svg viewBox="0 0 24 24"><path d="${HEART_PATH}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/></svg>`;

  window.CROCHET.installDefs();

  /* ---------------- elements ---------------- */
  const screens = [...document.querySelectorAll(".screen")];
  const envelope = $("#envelope");
  const stage = $("#stage");
  const stageInner = document.createElement("div");
  stageInner.className = "stage-inner";
  stage.append(stageInner);
  const prevBtn = $("#prev");
  const nextBtn = $("#next");
  const hint = $("#hint");
  const toFinal = $("#to-final");
  const progress = $("#progress");

  /* ---------------- copy ---------------- */
  $("#site-name").textContent = L.intro.siteName;
  $("#intro-title").innerHTML = `${esc(L.intro.title)} <span class="h">♡</span>`;
  $("#intro-sub").textContent = L.intro.subtitle;
  $("#open-letter").textContent = L.intro.button;
  toFinal.textContent = L.finalButton;
  $("#final-title").textContent = L.ending.title;
  $("#final-sub").textContent = L.ending.subtitle;
  $("#again").textContent = L.ending.again;
  $("#env-seal").innerHTML = window.CROCHET.heart();
  $("#final-heart").innerHTML =
    window.CROCHET.heart() +
    Array.from({ length: 4 }, () => `<span class="mini">${heartSVG("#e8798f")}</span>`).join("");

  /* ---------------- background collage ---------------- */
  // Tiles walk one shuffled list, so nothing repeats on screen until every
  // photo has been used. Small screens can't fit the whole bank at once, so
  // a gentle swap cycles the photos that aren't currently visible.
  let collageWidth = 0;
  let order = [];
  let cursor = 0;
  function nextPhoto() {
    const p = order[cursor % order.length];
    cursor++;
    return p;
  }
  function buildCollage(force) {
    if (!force && Math.abs(innerWidth - collageWidth) < 60) return; // ignore mobile URL-bar resizes
    collageWidth = innerWidth;
    const el = $("#collage");
    const W = innerWidth + 80;
    const H = Math.max(innerHeight, (screen && screen.height) || 0) + 120;
    const r = rng(20240214);
    order = PHOTOS.length
      ? shuffle(PHOTOS.slice(), r)
      : Array.from({ length: 12 }, (_, i) => ({ placeholder: true, w: 4, h: i % 3 ? 5 : 3.4 }));
    cursor = 0;
    // ~130px columns: 4 on phones, ~7 on tablets, 11-12 on laptops
    const cols = clamp(Math.round(W / 130), 4, 14);
    const colW = W / cols;
    const frag = document.createDocumentFragment();
    let tapeCount = 0;
    const tops = Array.from({ length: cols }, () => -colW * (0.15 + r() * 0.55));

    // fill row by row (shortest column first) so neighbours differ
    for (;;) {
      let c = 0;
      for (let i = 1; i < cols; i++) if (tops[i] < tops[c]) c = i;
      if (tops[c] >= H) break;
      const p = nextPhoto();
      const pw = colW * (1.08 + r() * 0.14);
      const ratio = clamp(p.h / p.w, 0.72, 1.3);
      const ph = pw * 0.91 * ratio + pw * 0.195;
      const x = c * colW + (colW - pw) / 2 + (r() - 0.5) * colW * 0.18;
      const rot = (r() - 0.5) * 15;
      const fig = document.createElement("figure");
      fig.className = "pol";
      if (r() < 0.22 && tapeCount++ < 14) fig.classList.add("taped");
      const pad = pw * 0.045;
      fig.style.cssText = `left:${x.toFixed(1)}px;top:${tops[c].toFixed(1)}px;width:${pw.toFixed(1)}px;padding:${pad.toFixed(1)}px ${pad.toFixed(1)}px ${(pw * 0.15).toFixed(1)}px;transform:rotate(${rot.toFixed(2)}deg);z-index:${Math.floor(r() * 5)}`;
      if (p.placeholder) {
        fig.classList.add("placeholder");
        fig.innerHTML = `<div class="ph" style="aspect-ratio:${1 / ratio};background:hsl(${340 + r() * 30} 70% ${86 + r() * 6}%)">our photo ♡</div>`;
      } else {
        const img = new Image();
        img.src = `${PHOTO_DIR}thumbs/${p.name}.webp`;
        img.alt = "";
        img.decoding = "async";
        img.style.aspectRatio = `${1 / ratio}`;
        img.dataset.name = p.name;
        fig.append(img);
      }
      frag.append(fig);
      tops[c] += ph * (0.74 + r() * 0.1);
    }
    el.replaceChildren(frag);
  }

  // swap one on-screen photo for one that isn't showing, every few seconds
  function startPhotoCycle() {
    if (reduceMotion || PHOTOS.length < 2) return;
    const r = rng(99);
    setInterval(() => {
      if (document.hidden) return;
      const imgs = Array.from(document.querySelectorAll("#collage img"));
      if (imgs.length >= PHOTOS.length) return; // everything already fits
      const shown = new Set(imgs.map((i) => i.dataset.name));
      const inView = imgs.filter((i) => {
        const b = i.getBoundingClientRect();
        return b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
      });
      if (!inView.length) return;
      let p;
      for (let tries = 0; tries < order.length; tries++) {
        p = nextPhoto();
        if (!shown.has(p.name)) break;
      }
      if (!p || shown.has(p.name)) return;
      const img = inView[Math.floor(r() * inView.length)];
      const pre = new Image();
      pre.onload = () => {
        img.classList.add("swapping");
        setTimeout(() => {
          img.src = pre.src;
          img.dataset.name = p.name;
          img.classList.remove("swapping");
        }, 700);
      };
      pre.src = `${PHOTO_DIR}thumbs/${p.name}.webp`;
    }, 3200);
  }

  /* ---------------- floating hearts & sparkles ---------------- */
  function buildFloaters() {
    if (reduceMotion) return;
    const r = rng(7);
    const el = $("#floaters");
    const colors = ["#e8798f", "#f2a7b5", "#f7c6cf", "#fffaf2", "#dc8d9d"];
    const n = innerWidth < 600 ? 10 : 16;
    let html = "";
    for (let i = 0; i < n; i++) {
      html += `<div class="floater" style="--x:${(r() * 100).toFixed(1)}%;--s:${(9 + r() * 15).toFixed(0)}px;--d:${(15 + r() * 14).toFixed(1)}s;--delay:${(-r() * 28).toFixed(1)}s;--drift:${((r() - 0.5) * 90).toFixed(0)}px;--o:${(0.35 + r() * 0.4).toFixed(2)}">${heartSVG(colors[i % colors.length])}</div>`;
    }
    for (let i = 0; i < 7; i++) {
      html += `<div class="sparkle-dot" style="--x:${(r() * 96).toFixed(1)}%;--y:${(r() * 92).toFixed(1)}%;--s:${(8 + r() * 8).toFixed(0)}px;--d:${(3 + r() * 3).toFixed(1)}s;--delay:${(-r() * 6).toFixed(1)}s"><svg viewBox="-10 -10 20 20"><path d="M0-10Q1.8-1.8 10 0Q1.8 1.8 0 10Q-1.8 1.8-10 0Q-1.8-1.8 0-10Z" fill="#f6d58a"/></svg></div>`;
    }
    el.innerHTML = html;
  }

  /* ---------------- screens ---------------- */
  function showScreen(id) {
    screens.forEach((s) => {
      s.hidden = false;
      const on = s.id === id;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
    });
    document.body.className = `state-${id}`;
  }

  /* ---------------- the letter ---------------- */
  let idx = -1;
  let maxSeen = 0;
  let finalTimer = 0;

  progress.innerHTML = MSGS.map(
    (m, i) => `<li><button type="button" data-i="${i}" aria-label="Message ${i + 1}">${heartSVG("transparent")}</button></li>`
  ).join("");
  progress.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && !b.disabled) go(+b.dataset.i);
  });

  const TILTS = [-1.1, 0.9, -0.6, 1.2, -0.9, 0.5, -1.3, 0.8];

  function sceneFor(i) {
    const m = MSGS[i];
    const c = window.CROCHET.build(m.character);
    const pos = (u) => `left:calc(50% + var(--cw) * ${(u / 240).toFixed(4)})`;
    const drawn = !m.image;
    const arms = drawn
      ? c.arms.map((a, j) => a.replace("<svg ", `<svg style="${pos(j ? c.armSpread - 25 : -c.armSpread - 25)}" `)).join("")
      : "";
    const feet = drawn
      ? c.feet.map((f, j) => f.replace("<svg ", `<svg style="${pos(j ? c.feetSpread - 22 : -c.feetSpread - 22)}" `)).join("")
      : "";
    const art = drawn ? c.svg : `<img class="char-img" src="${esc(m.image)}" alt="">`;

    const scene = document.createElement("article");
    scene.className = "scene";
    scene.dataset.character = m.character;
    scene.setAttribute("aria-label", `Message ${i + 1} of ${MSGS.length}`);
    scene.innerHTML = `
      <div class="char-wrap">${art}</div>
      <div class="board-wrap">
        ${feet}
        <div class="board" style="--tilt:${TILTS[i % TILTS.length]}deg">
          <h2>${esc(m.title)}</h2>
          ${m.body.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${m.label ? `<span class="tag">${esc(m.label)}</span>` : ""}
        </div>
        ${arms}
      </div>`;
    return scene;
  }

  function go(i, first) {
    if (i < 0 || i >= MSGS.length || i === idx) return;
    const dir = first ? "first" : i > idx ? "next" : "prev";

    stageInner.querySelectorAll(".scene.leaving").forEach((n) => n.remove());
    const old = stageInner.querySelector(".scene.current");
    if (old) {
      old.className = `scene leaving leave-${dir}`;
      old.setAttribute("aria-hidden", "true");
      setTimeout(() => old.remove(), reduceMotion ? 0 : 430);
    }
    const s = sceneFor(i);
    s.classList.add("current", `enter-${dir}`);
    stageInner.append(s);

    idx = i;
    maxSeen = Math.max(maxSeen, i);
    stage.scrollTop = 0;
    updateNav();
  }

  function updateNav() {
    const last = idx === MSGS.length - 1;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = last;
    nextBtn.classList.toggle("gone", last);
    nextBtn.closest(".letter-nav").classList.toggle("is-last", last);
    hint.classList.toggle("gone", idx !== 0);

    [...progress.querySelectorAll("button")].forEach((b, i) => {
      b.classList.toggle("seen", i <= maxSeen);
      b.classList.toggle("current", i === idx);
      b.disabled = i > maxSeen || i === idx;
      if (i === idx) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });

    clearTimeout(finalTimer);
    if (last) {
      const hadFocus = document.activeElement === nextBtn;
      toFinal.hidden = false;
      finalTimer = setTimeout(() => {
        toFinal.classList.add("shown");
        if (hadFocus) toFinal.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 1600);
    } else {
      toFinal.classList.remove("shown");
      toFinal.hidden = true;
    }
  }

  const next = () => {
    if (idx === MSGS.length - 1) {
      clearTimeout(finalTimer);
      toFinal.classList.add("shown");
    } else go(idx + 1);
  };
  const prev = () => go(idx - 1);
  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  // swipe
  let sx = 0, sy = 0, tracking = false;
  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return (tracking = false);
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (!tracking) return;
    tracking = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? next : prev)();
  }, { passive: true });

  // keyboard
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!$("#letter").classList.contains("is-active")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  });

  // blinking
  (function blinkLoop() {
    setTimeout(() => {
      const svg = stageInner.querySelector(".scene.current .char-svg");
      if (svg && !reduceMotion) {
        svg.classList.add("blink");
        setTimeout(() => svg.classList.remove("blink"), 130);
        if (Math.random() < 0.25) {
          setTimeout(() => svg.classList.add("blink"), 260);
          setTimeout(() => svg.classList.remove("blink"), 390);
        }
      }
      blinkLoop();
    }, 2400 + Math.random() * 3200);
  })();

  function startLetter() {
    showScreen("letter");
    stageInner.replaceChildren();
    idx = -1;
    go(0, true);
  }

  /* ---------------- intro ---------------- */
  let opening = false;
  $("#open-letter").addEventListener("click", () => {
    if (opening) return;
    opening = true;
    envelope.classList.add("open");
    $("#intro").classList.add("opening");
    setTimeout(() => {
      startLetter();
      setTimeout(() => nextBtn.focus({ preventScroll: true }), 50);
    }, reduceMotion ? 120 : 1750);
  });

  /* ---------------- final ---------------- */
  toFinal.addEventListener("click", () => {
    showScreen("final");
    $("#final").scrollTop = 0;
    setTimeout(() => $("#final-title").focus({ preventScroll: true }), 900);
  });
  $("#final-title").tabIndex = -1;

  $("#again").addEventListener("click", () => {
    startLetter();
    setTimeout(() => nextBtn.focus({ preventScroll: true }), 50);
  });

  /* ---------------- boot ---------------- */
  buildCollage(true);
  startPhotoCycle();
  buildFloaters();
  let rt = 0;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => buildCollage(false), 200);
  });

  // handy for previewing a specific page: index.html#3  or  index.html#final
  const h = location.hash.slice(1);
  if (h === "final") {
    maxSeen = MSGS.length - 1;
    showScreen("final");
  } else if (/^\d+$/.test(h)) {
    maxSeen = clamp(+h - 1, 0, MSGS.length - 1);
    showScreen("letter");
    go(maxSeen, true);
  } else {
    showScreen("intro");
  }
})();
