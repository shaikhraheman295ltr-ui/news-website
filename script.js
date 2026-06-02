/* ═══════════════════════════════════════════════════════════════════════════
   NewsFlash — script.js
   Full rewrite: particles, spotlight, fixed refresh, staggered cards
═══════════════════════════════════════════════════════════════════════════ */

"use strict";

/* ── API config ─────────────────────────────────────────────────────────── */
const API_KEY = "72343ce61ffa78dbd487319404cb6d34";
let currentCat = "general";

/* ── Category → emoji map ───────────────────────────────────────────────── */
const CAT_ICON = {
  general:       "🌐",
  technology:    "💻",
  sports:        "⚽",
  business:      "📈",
  entertainment: "🎬",
  health:        "🩺",
  science:       "🔬",
};

/* ════════════════════════════════════════════════════════════════════════════
   1.  PARTICLE CANVAS BACKGROUND
════════════════════════════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let W, H, particles;
  const COUNT = 55;
  const MAX_DIST = 120;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    spawnParticles();
  }

  function spawnParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 1.3 + 0.3,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      a:  Math.random() * 0.3 + 0.05,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    /* move & wrap */
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    /* draw dots */
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.a})`;
      ctx.fill();
    });

    /* draw connecting lines */
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MAX_DIST) {
          const alpha = 0.07 * (1 - dist / MAX_DIST);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  resize();
  tick();
})();


/* ════════════════════════════════════════════════════════════════════════════
   2.  CURSOR SPOTLIGHT  (smooth lerp follow)
════════════════════════════════════════════════════════════════════════════ */
(function initSpotlight() {
  const spot = document.getElementById("spotlight");
  if (!spot) return;

  let tx = window.innerWidth  / 2;
  let ty = window.innerHeight / 2;
  let cx = tx, cy = ty;

  document.addEventListener("mousemove", e => {
    tx = e.clientX;
    ty = e.clientY;
  });

  /* Hide spotlight when mouse leaves the window */
  document.addEventListener("mouseleave", () => {
    spot.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    spot.style.opacity = "1";
  });

  function frame() {
    /* smooth lerp: 8 % per frame ≈ nice trailing feel */
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    spot.style.left = cx + "px";
    spot.style.top  = cy + "px";
    requestAnimationFrame(frame);
  }
  frame();
})();


/* ════════════════════════════════════════════════════════════════════════════
   3.  UTILITY — time ago
════════════════════════════════════════════════════════════════════════════ */
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const s = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (s < 60)    return `${s}s ago`;
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}


/* ════════════════════════════════════════════════════════════════════════════
   4.  SKELETON PLACEHOLDERS
════════════════════════════════════════════════════════════════════════════ */
function showSkeletons(n = 6) {
  const box = document.getElementById("news-container");
  box.innerHTML = "";
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "skel";
    el.innerHTML = `
      <div class="skel-img"></div>
      <div class="skel-body">
        <div class="skel-line s"></div>
        <div class="skel-line f"></div>
        <div class="skel-line m"></div>
        <div class="skel-line f"></div>
        <div class="skel-line s"></div>
      </div>`;
    frag.appendChild(el);
  }
  box.appendChild(frag);
}


/* ════════════════════════════════════════════════════════════════════════════
   5.  TICKER UPDATE
════════════════════════════════════════════════════════════════════════════ */
function updateTicker(articles) {
  const track = document.getElementById("ticker-track");
  if (!track || !articles || !articles.length) return;
  const html = articles.slice(0, 8)
    .map(a => `<span class="ticker-item"><span class="ticker-bullet">●</span>${a.title || ""}</span>`)
    .join("");
  /* doubled so the seamless loop always has content */
  track.innerHTML = html + html;
}


/* ════════════════════════════════════════════════════════════════════════════
   6.  BUILD ONE CARD  (returns DOM node)
════════════════════════════════════════════════════════════════════════════ */
function buildCard(article, index) {
  const featured = (index === 0);
  const icon     = CAT_ICON[currentCat] || "📰";
  const source   = (article.source && article.source.name) ? article.source.name : "Unknown";
  const ago      = timeAgo(article.publishedAt);
  const title    = article.title       || "No title available";
  const desc     = article.description || "No description available.";
  const url      = article.url         || "#";

  /* image or placeholder */
  const imgInner = article.image
    ? `<img
         src="${article.image}"
         alt=""
         loading="lazy"
         onerror="this.outerHTML='<div class=\\'img-ph\\'>${icon}</div>'"
       />`
    : `<div class="img-ph">${icon}</div>`;

  /* create wrapper */
  const card = document.createElement("div");
  card.className = "news-card" + (featured ? " is-featured" : "");

  card.innerHTML = `
    <div class="card-img">
      ${imgInner}
      <span class="cat-tag">${icon} ${currentCat}</span>
    </div>
    <div class="card-body">
      <div class="card-meta">
        <span class="source-pill">${source}</span>
        <span class="meta-dot">·</span>
        <span>${ago}</span>
      </div>
      <div class="card-sep"></div>
      <h2 class="card-title">${title}</h2>
      <p  class="card-desc">${desc}</p>
      <div class="card-foot">
        <a class="read-btn"
           href="${url}"
           target="_blank"
           rel="noopener noreferrer"
           onclick="event.stopPropagation()">
          Read More <span class="arrow">→</span>
        </a>
      </div>
    </div>`;

  /* staggered entry: add .in class after a delay so CSS transition fires */
  const delay = index * 75; /* 75 ms between each card */
  setTimeout(() => card.classList.add("in"), delay);

  return card;
}


/* ════════════════════════════════════════════════════════════════════════════
   7.  MAIN FETCH
════════════════════════════════════════════════════════════════════════════ */
async function fetchNews(category, keyword) {
  category = category || "general";
  keyword  = keyword  || "";

  showSkeletons(6);

  /* update UI labels */
  const capCat = category.charAt(0).toUpperCase() + category.slice(1);
  document.getElementById("cat-label").textContent  = capCat;
  document.getElementById("count").textContent      = "…";
  document.getElementById("time-label").textContent = "Fetching…";

  const sectEl = document.getElementById("section-lbl");
  if (sectEl) {
    sectEl.textContent = keyword
      ? `Results for "${keyword}"`
      : `Latest ${capCat} Stories`;
  }

  let url = `https://gnews.io/api/v4/top-headlines?token=${API_KEY}&lang=en&topic=${category}&max=10`;
  if (keyword) url += `&q=${encodeURIComponent(keyword)}`;

  try {
    const res  = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const box = document.getElementById("news-container");
    box.innerHTML = "";

    if (!data.articles || data.articles.length === 0) {
      showEmptyState("🔍", "No articles found",
        "Try a different keyword or category.");
      document.getElementById("count").textContent      = "0";
      document.getElementById("time-label").textContent = "No results";
      return;
    }

    /* stats */
    document.getElementById("count").textContent = data.articles.length;
    document.getElementById("time-label").textContent =
      "Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    updateTicker(data.articles);

    /* build all cards then append in one shot */
    const frag = document.createDocumentFragment();
    data.articles.forEach((art, i) => frag.appendChild(buildCard(art, i)));
    box.appendChild(frag);

  } catch (err) {
    console.error("fetchNews:", err);
    showEmptyState("⚡", "Connection Error",
      "Could not reach the news server. Check your connection or API key.");
    document.getElementById("count").textContent      = "—";
    document.getElementById("time-label").textContent = "Error";
  }
}


/* ════════════════════════════════════════════════════════════════════════════
   8.  EMPTY / ERROR STATE
════════════════════════════════════════════════════════════════════════════ */
function showEmptyState(icon, heading, body) {
  const box = document.getElementById("news-container");
  box.innerHTML = "";
  const msg = document.createElement("div");
  msg.className = "state-msg";
  msg.innerHTML = `
    <div class="ico">${icon}</div>
    <h3>${heading}</h3>
    <p>${body}</p>`;
  box.appendChild(msg);
}


/* ════════════════════════════════════════════════════════════════════════════
   9.  SEARCH
════════════════════════════════════════════════════════════════════════════ */
function searchNews() {
  const kw = document.getElementById("search-input").value.trim();
  fetchNews(currentCat, kw);
}


/* ════════════════════════════════════════════════════════════════════════════
   10. REFRESH  — force-restarts the CSS animation every click
════════════════════════════════════════════════════════════════════════════ */
function doRefresh() {
  const btn  = document.getElementById("btn-refresh");
  const icon = btn.querySelector(".spin-icon");

  /* Step 1: remove the class so the animation stops */
  btn.classList.remove("spinning");

  /* Step 2: force the browser to acknowledge the removal (reflow) */
  void icon.offsetWidth;

  /* Step 3: re-add class → animation plays from the start */
  btn.classList.add("spinning");

  /* Step 4: clean up after the animation (0.65 s) */
  clearTimeout(btn._t);
  btn._t = setTimeout(() => btn.classList.remove("spinning"), 700);

  /* fetch fresh news */
  fetchNews(currentCat, document.getElementById("search-input").value.trim());
}


/* ════════════════════════════════════════════════════════════════════════════
   11. CATEGORY PICKER
════════════════════════════════════════════════════════════════════════════ */
function pickCat(cat, el) {
  currentCat = cat;
  document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("search-input").value = "";
  fetchNews(cat, "");
}


/* ════════════════════════════════════════════════════════════════════════════
   12. KEYBOARD — Enter key triggers search
════════════════════════════════════════════════════════════════════════════ */
document.getElementById("search-input").addEventListener("keydown", function(e) {
  if (e.key === "Enter") searchNews();
});


/* ════════════════════════════════════════════════════════════════════════════
   13. INIT
════════════════════════════════════════════════════════════════════════════ */
(function init() {
  /* highlight first category button */
  const firstBtn = document.getElementById("cat-general");
  if (firstBtn) firstBtn.classList.add("active");

  /* load news */
  fetchNews(currentCat, "");
})();
