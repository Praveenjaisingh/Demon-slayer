const API = {
  characters: "/api/characters",
  techniques: "/api/techniques",
  demons: "/api/demons",
  quote: "/api/quote",
  strike: "/api/strike",
  stats: "/api/stats"
};

(function emberField() {
  const layer = document.getElementById("emberLayer");
  const count = window.innerWidth < 700 ? 12 : 34;
  for (let i = 0; i < count; i++) spawnEmber(true);

  function spawnEmber(initial) {
    const ember = document.createElement("div");
    ember.className = "ember";
    const size = 2 + Math.random() * 4;
    const left = Math.random() * 100;
    const duration = 6 + Math.random() * 9;
    const delay = initial ? Math.random() * duration : 0;
    const drift = (Math.random() * 80 - 40) + "px";

    ember.style.left = left + "vw";
    ember.style.width = size + "px";
    ember.style.height = size + "px";
    ember.style.setProperty("--drift", drift);
    ember.style.animationDuration = duration + "s";
    ember.style.animationDelay = "-" + delay + "s";

    layer.appendChild(ember);
  }
})();

const Lightning = (function () {
  const canvas = document.getElementById("lightningCanvas");
  const ctx = canvas.getContext("2d");
  const flashEl = document.getElementById("flashOverlay");
  let bolts = [];
  let lastSpawn = 0;
  const SPAWN_COOLDOWN = 220; 

  function resize() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function buildSegments(x1, y1, x2, y2, depth, displace, segments) {
    if (depth <= 0) {
      segments.push([x1, y1, x2, y2]);
      return;
    }
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
    buildSegments(x1, y1, mx, my, depth - 1, displace / 1.8, segments);
    buildSegments(mx, my, x2, y2, depth - 1, displace / 1.8, segments);

    if (Math.random() < 0.28 && depth > 1) {
      const bx = mx + (Math.random() - 0.5) * displace * 1.6;
      const by = my + Math.random() * displace;
      buildSegments(mx, my, bx, by, depth - 2, displace / 2, segments);
    }
  }

  function spawnBolt(x, y, opts = {}) {
    const color = opts.color || "#bfe9ff";
    const startY = opts.startY ?? Math.max(0, y - (140 + Math.random() * 120));
    const startX = opts.startX ?? (x + (Math.random() - 0.5) * 80);
    const segments = [];
    buildSegments(startX, startY, x, y, 4, 60, segments);

    bolts.push({
      segments,
      color,
      life: 1,
      decay: opts.decay || (0.06 + Math.random() * 0.03),
      width: opts.width || 2
    });

    if (bolts.length > 12) bolts.shift();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bolts.forEach((bolt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(bolt.life, 0);
      ctx.strokeStyle = bolt.color;
      ctx.shadowColor = bolt.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = bolt.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      bolt.segments.forEach(([x1, y1, x2, y2]) => {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      });
      ctx.stroke();
      ctx.restore();
      bolt.life -= bolt.decay;
    });
    bolts = bolts.filter((b) => b.life > 0);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function ambientStrike(x, y) {
    const now = performance.now();
    if (now - lastSpawn < SPAWN_COOLDOWN) return;
    if (Math.random() > 0.4) return; 
    lastSpawn = now;
    spawnBolt(x, y, { color: "#a9e4ff", width: 1.6, decay: 0.08 });
  }

  function strongStrike(x, y) {
    spawnBolt(x, y, { color: "#eaf7ff", width: 3, decay: 0.05 });
    spawnBolt(x, y, { color: "#3fd0ff", width: 1.5, decay: 0.07 });
    flashEl.classList.remove("flash");
    void flashEl.offsetWidth; 
    flashEl.classList.add("flash");
    document.body.classList.remove("shake");
    void document.body.offsetWidth;
    document.body.classList.add("shake");
    reportStrike();
  }

  function reportStrike() {
    fetch(API.strike, { method: "POST" })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) updateStatsLine({ totalStrikes: data.totalStrikes });
      })
      .catch(() => {});
  }

  return { ambientStrike, strongStrike };
})();

document.addEventListener("mousemove", (e) => {
  Lightning.ambientStrike(e.clientX, e.clientY);
});
document.addEventListener("click", (e) => {
  Lightning.strongStrike(e.clientX, e.clientY);
});
document.addEventListener("touchmove", (e) => {
  const t = e.touches[0];
  if (t) Lightning.ambientStrike(t.clientX, t.clientY);
}, { passive: true });

function renderCharacterCard(c) {
  const wideClass = c.wide ? " wide" : "";
  return `
    <article class="slayer-card${wideClass} reveal" style="--accent:${c.accent};">
      <div class="card-img-wrap">
        <img src="${c.image}" alt="${c.name}" loading="lazy">
        <div class="card-shadow-overlay"></div>
        <div class="card-glow"></div>
      </div>
      <div class="card-body">
        <h3>${c.name}</h3>
        <p>${c.description}</p>
        <span class="tag">${c.jp}</span>
      </div>
    </article>
  `;
}

function loadCharacters() {
  fetch(API.characters)
    .then((r) => r.json())
    .then((res) => {
      if (!res.ok) return;
      const grid = document.getElementById("cardGrid");
      grid.innerHTML = res.data.map(renderCharacterCard).join("");
      observeReveal(grid.querySelectorAll(".reveal"));
      bindTilt(grid.querySelectorAll(".slayer-card"));

      const thunderCard = [...grid.querySelectorAll(".slayer-card")].find((card, i) =>
        res.data[i] && res.data[i].id === "thunder"
      );
      if (thunderCard) {
        thunderCard.addEventListener("mouseenter", () => {
          const rect = thunderCard.getBoundingClientRect();
          Lightning.strongStrike(rect.left + rect.width / 2, rect.top + 20);
        });
      }
    })
    .catch(() => {
      const grid = document.getElementById("cardGrid");
      grid.innerHTML = `<p class="section-sub">Could not reach the server — start it with "npm start".</p>`;
    });
}

function renderDemonCard(d) {
  return `
    <article class="demon-card reveal" style="--accent:${d.accent};">
      <img src="${d.image}" alt="${d.name}" loading="lazy">
      <div class="demon-info">
        <h3>${d.name}</h3>
        <span class="tag-jp">${d.jp}</span>
        <p>${d.description}</p>
        <span class="demon-threat">${d.threat}</span>
      </div>
    </article>
  `;
}

function loadDemons() {
  const grid = document.getElementById("demonGrid");
  if (!grid) return;
  fetch(API.demons)
    .then((r) => r.json())
    .then((res) => {
      if (!res.ok) return;
      grid.innerHTML = res.data.map(renderDemonCard).join("");
      observeReveal(grid.querySelectorAll(".reveal"));
      bindTilt(grid.querySelectorAll(".demon-card"));
    })
    .catch(() => {
      grid.innerHTML = `<p class="section-sub">Could not reach the server — start it with "npm start".</p>`;
    });
}

function loadTechniques() {
  fetch(API.techniques)
    .then((r) => r.json())
    .then((res) => {
      if (!res.ok) return;
      const list = document.getElementById("styleList");
      list.innerHTML = res.data
        .map(
          (t) => `<li data-style="${t.id}" data-color="${t.color}">${t.label} <em>${t.jp}</em></li>`
        )
        .join("");
      bindStyleHovers();
    })
    .catch(() => {});
}

function loadQuote() {
  const el = document.getElementById("quoteLine");
  if (!el) return;
  el.style.opacity = 0;
  fetch(API.quote)
    .then((r) => r.json())
    .then((res) => {
      if (res.ok) {
        el.textContent = `"${res.quote}"`;
        el.style.opacity = 1;
      }
    })
    .catch(() => {});
}

function updateStatsLine(partial) {
  const el = document.getElementById("statsLine");
  if (!el) return;
  fetch(API.stats)
    .then((r) => r.json())
    .then((res) => {
      if (!res.ok) return;
      const strikes = partial?.totalStrikes ?? res.totalStrikes;
      el.textContent = `${res.totalVisits} souls have entered — ${strikes} lightning strikes called down`;
    })
    .catch(() => {
      el.textContent = "Server offline — run \"npm start\" to awaken it.";
    });
}

function bindStyleHovers() {
  const seal = document.getElementById("breathSeal");
  const particleHost = document.getElementById("sealParticles");
  const styleItems = document.querySelectorAll(".style-list li");
  if (!seal) return;

  function burst(color) {
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 90;
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;

      p.style.background = color;
      p.style.boxShadow = `0 0 8px ${color}`;
      p.style.left = "50%";
      p.style.top = "50%";
      p.style.transition = `transform ${0.7 + Math.random() * 0.5}s cubic-bezier(.2,.8,.2,1), opacity 0.9s ease`;
      particleHost.appendChild(p);

      requestAnimationFrame(() => {
        p.style.opacity = "1";
        p.style.transform = `translate(${x}px, ${y}px)`;
      });
      setTimeout(() => (p.style.opacity = "0"), 500);
      setTimeout(() => p.remove(), 1300);
    }
  }

  seal.addEventListener("mouseenter", () => burst("#3fd0ff"));
  styleItems.forEach((item) => {
    item.addEventListener("mouseenter", () => {
      const color = item.getAttribute("data-color") || "#3fd0ff";
      burst(color);
      seal.querySelector(".seal-kanji").style.filter = `drop-shadow(0 0 22px ${color})`;
      if (item.getAttribute("data-style") === "thunder") {
        const rect = item.getBoundingClientRect();
        Lightning.strongStrike(rect.right + 40, rect.top + rect.height / 2);
      }
    });
    item.addEventListener("mouseleave", () => {
      seal.querySelector(".seal-kanji").style.filter = "";
    });
  });
}

function observeReveal(nodeList) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  nodeList.forEach((el) => io.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  loadCharacters();
  loadTechniques();
  loadDemons();
  loadQuote();
  updateStatsLine();

  setInterval(loadQuote, 12000);
  setInterval(() => updateStatsLine(), 8000);

  const staticReveals = document.querySelectorAll(
    ".gallery-item, .breathing-text, .seal-wrap, .section-title, .section-sub"
  );
  staticReveals.forEach((el) => el.classList.add("reveal"));
  observeReveal(staticReveals);

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("mouseenter", () => {
      const rect = item.getBoundingClientRect();
      Lightning.strongStrike(rect.left + rect.width / 2, rect.top + 30);
    });
  });
});

(function heroParallax() {
  const hero = document.querySelector(".hero");
  const content = document.querySelector(".hero-content");
  if (!hero || !content) return;

  hero.addEventListener("mousemove", (e) => {
    const { innerWidth: w, innerHeight: h } = window;
    const x = (e.clientX / w - 0.5) * 10;
    const y = (e.clientY / h - 0.5) * 10;
    content.style.transform = `translate(${x}px, ${y}px)`;
  });
  hero.addEventListener("mouseleave", () => {
    content.style.transform = "translate(0,0)";
  });
})();

(function navShadow() {
  const nav = document.querySelector(".navbar");
  if (!nav) return;
  window.addEventListener("scroll", () => {
    nav.style.boxShadow = window.scrollY > 40 ? "0 10px 30px rgba(0,0,0,0.5)" : "none";
  });
})();

(function preloader() {
  const el = document.getElementById("preloader");
  if (!el) return;
  const hide = () => el.classList.add("hidden");
  if (document.readyState === "complete") {
    setTimeout(hide, 500);
  } else {
    window.addEventListener("load", () => setTimeout(hide, 500));
  }
  setTimeout(hide, 3500);
})();

(function mobileNav() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  const overlay = document.getElementById("navOverlay");
  if (!toggle || !links || !overlay) return;

  function closeMenu() {
    toggle.classList.remove("open");
    links.classList.remove("open");
    overlay.classList.remove("show");
    toggle.setAttribute("aria-expanded", "false");
  }
  function toggleMenu() {
    const isOpen = links.classList.toggle("open");
    toggle.classList.toggle("open", isOpen);
    overlay.classList.toggle("show", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  }

  toggle.addEventListener("click", toggleMenu);
  overlay.addEventListener("click", closeMenu);
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
})();

(function scrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + "%";
  });
})();

(function customCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!dot || !ring) return;

  let ringX = window.innerWidth / 2, ringY = window.innerHeight / 2;
  let targetX = ringX, targetY = ringY;

  document.addEventListener("mousemove", (e) => {
    targetX = e.clientX; targetY = e.clientY;
    dot.style.left = e.clientX + "px";
    dot.style.top = e.clientY + "px";
  });

  function animateRing() {
    ringX += (targetX - ringX) * 0.18;
    ringY += (targetY - ringY) * 0.18;
    ring.style.left = ringX + "px";
    ring.style.top = ringY + "px";
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const growables = "a, button, .slayer-card, .demon-card, .gallery-item, .style-list li";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(growables)) ring.classList.add("grow");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(growables)) ring.classList.remove("grow");
  });
})();

(function backToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 600);
  });
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();

function bindTilt(cards) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}
