/* ============================================================
   Khamphone Saypaseuth — CV / Portfolio
   Projects data, gallery lightbox, nav + scroll reveals
   ============================================================ */

const PROJECTS = [
  {
    slug: "tvet-mis",
    name: "TVET MIS",
    client: "Ministry of Education and Sports",
    funder: "World Bank",
    live: "https://tvet.lesmis.edu.la:5001/",
    desc: "Sector planning and management information system for technical and vocational education. Led architecture, database design, requirements validation, development supervision, testing, deployment, dashboards, documentation and training."
  },
  {
    slug: "lesmis-emis",
    name: "LESMIS / EMIS",
    client: "Ministry of Education and Sports",
    funder: "EU · UNICEF",
    live: "https://lesmis.edu.la/",
    desc: "National education planning and management information system consolidating annual school development plans, resources and indicators — with bilingual forms, dashboards and map visualisation used for national planning and reporting."
  },
  {
    slug: "smart-odsc",
    name: "Smart ODSC",
    client: "Government One-Door Service Centres",
    funder: "UNDP",
    live: "https://odsc.gov.la/",
    desc: "Public-service delivery platform for one-door service centres. Technical guidance on architecture and requirements, QA and test planning, hosting and security oversight, cross-ministry integration and multi-province roll-out."
  },
  {
    slug: "doe-mis-deppmis",
    name: "DOE-MIS / DEPPMIS",
    client: "Ministry of Planning and Investment → Ministry of Finance",
    funder: "JICA",
    live: "https://doemis.cyberia.la/",
    desc: "Management information system for public investment project evaluation and monitoring, delivered under the JICA PIM Advisory Team — technical specifications, bidding support, vendor QA, installation, training and hand-over."
  },
  {
    slug: "lnsis",
    name: "LNSIS",
    client: "Department of Forestry",
    funder: "UNEP-WCMC · UN-REDD",
    live: "https://lnsis.replit.app/",
    desc: "Bilingual national safeguards information and reporting platform. Authored the SRS and IT solutions document; built the beta platform with village-to-national submission, review, consolidation and publication workflows."
  },
  {
    slug: "moes-accounting",
    name: "MoES Accounting System",
    client: "Ministry of Education and Sports",
    funder: "UNICEF",
    live: null,
    desc: "Government accounting and financial-record application. System management, technical support and operational continuity for ministry finance users — public-sector budget coding, expenditure recording and financial reporting."
  },
  {
    slug: "pmis",
    name: "PMIS",
    client: "Ministry of Education and Sports",
    funder: "MoES",
    live: null,
    desc: "Personnel management information system for ministry staff records. System management, technical support and integration coordination with LESMIS."
  },
  {
    slug: "laolandreg",
    name: "LaoLandReg",
    client: "Ministry of Natural Resources and Environment",
    funder: "GIZ",
    live: null,
    desc: "National digital land registration system. Further development in joint venture with French and German developers — system and database design support, testing and coordination."
  },
  {
    slug: "state-land",
    name: "State Land System",
    client: "Ministry of Natural Resources and Environment",
    funder: "ADB",
    live: null,
    desc: "State land management application and database. Requirements analysis, software and database development, documentation, testing and operational support."
  }
];

let GALLERY = {}; // slug -> [filenames]

/* ---------------- render project cards ---------------- */
const grid = document.getElementById("projectGrid");

function renderCards() {
  grid.innerHTML = "";
  PROJECTS.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "project-card reveal";
    card.dataset.slug = p.slug;
    card.style.transitionDelay = (i % 3) * 0.07 + "s";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-haspopup", "dialog");
    card.innerHTML = `
      <div class="pc-top">
        <h3>${p.name}</h3>
        <span class="pc-funder">${p.funder}</span>
      </div>
      <p class="pc-client">${p.client}</p>
      <p class="pc-desc">${p.desc}</p>
      <div class="pc-foot">
        ${p.live ? `<a class="pc-live" href="${p.live}" target="_blank" rel="noopener">View system ↗</a>` : "<span></span>"}
        <span class="pc-view">Gallery →</span>
      </div>`;
    card.addEventListener("click", e => {
      if (e.target.closest(".pc-live")) return; // let the live link navigate
      if (!(GALLERY[p.slug] || []).length) return;
      openLightbox(p);
    });
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if ((GALLERY[p.slug] || []).length) openLightbox(p);
      }
    });
    grid.appendChild(card);
    observeReveal(card);
  });
  updateCardActions();
}

/* hide the Gallery action on projects that have no screenshots yet */
function updateCardActions() {
  document.querySelectorAll(".project-card").forEach(card => {
    const p = PROJECTS.find(x => x.slug === card.dataset.slug);
    const empty = !(GALLERY[card.dataset.slug] || []).length;
    card.classList.toggle("no-gallery", empty);
    card.classList.toggle("no-live", !p.live);
    if (empty) {
      card.removeAttribute("role");
      card.removeAttribute("tabindex");
      card.removeAttribute("aria-haspopup");
    } else {
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-haspopup", "dialog");
    }
  });
}

/* ---------------- gallery manifest ---------------- */
fetch("/gallery/gallery.json")
  .then(r => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then(data => {
    GALLERY = data || {};
    updateCardActions();
  });

/* ---------------- lightbox ---------------- */
const lb = document.getElementById("lightbox");
const lbPanel = lb.querySelector(".lb-panel");
const lbTitle = document.getElementById("lbTitle");
const lbMeta = document.getElementById("lbMeta");
const lbGrid = document.getElementById("lbGrid");
const lbStage = document.getElementById("lbStage");
const lbImg = document.getElementById("lbImg");
const lbBack = document.getElementById("lbBack");
const lbShuffle = document.getElementById("lbShuffle");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");
const lbCounter = document.getElementById("lbCounter");
const lbLive = document.getElementById("lbLive");

let current = { project: null, index: 0, shots: [] };

function openLightbox(project) {
  current = { project, index: 0, shots: [...(GALLERY[project.slug] || [])] };
  lbTitle.textContent = project.name;
  lbMeta.textContent = project.client + " · " + project.funder;
  if (project.live) {
    lbLive.href = project.live;
    lbLive.classList.remove("hidden");
  } else {
    lbLive.classList.add("hidden");
  }
  const shots = current.shots;
  lbBack.style.display = shots.length ? "" : "none";
  lbShuffle.style.display = shots.length > 1 ? "" : "none";
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  if (shots.length === 0) {
    setMode("zoom");
    showImage();
  } else {
    showGrid();
  }
}

function setMode(mode) {
  lbPanel.classList.toggle("mode-grid", mode === "grid");
  lbPanel.classList.toggle("mode-zoom", mode === "zoom");
}

function showGrid() {
  const shots = current.shots;
  resetZoom();
  setMode("grid");
  lbCounter.textContent = shots.length + (shots.length === 1 ? " screenshot" : " screenshots");
  lbGrid.innerHTML = "";
  shots.forEach((file, i) => {
    const btn = document.createElement("button");
    btn.className = "lb-thumb";
    btn.dataset.file = file;
    btn.style.animationDelay = Math.min(i * 0.05, 0.5) + "s";
    btn.setAttribute("aria-label", "View screenshot " + (i + 1));
    btn.innerHTML = `
      <img src="/gallery/${current.project.slug}/${encodeURIComponent(file)}" alt="">
      <span class="lb-thumb-no">${i + 1} / ${shots.length}</span>`;
    btn.addEventListener("click", () => {
      current.index = [...lbGrid.children].indexOf(btn);
      setMode("zoom");
      showImage();
    });
    lbGrid.appendChild(btn);
    const img = btn.querySelector("img");
    if (img.complete) sizeThumb(btn);
    else img.addEventListener("load", () => sizeThumb(btn), { once: true });
  });
  lbGrid.scrollTop = 0;
}

/* masonry: landscape tiles go wide, every tile spans grid rows to match
   its natural aspect ratio */
const GRID_ROW = 10;
function gridGap() { return parseFloat(getComputedStyle(lbGrid).rowGap) || 14; }

function sizeThumb(btn) {
  const img = btn.querySelector("img");
  if (!img.naturalWidth) return;
  const aspect = img.naturalWidth / img.naturalHeight;
  const tracks = getComputedStyle(lbGrid).gridTemplateColumns.split(" ").filter(t => t !== "none");
  const cols = tracks.length;
  const colW = parseFloat(tracks[0]) || btn.offsetWidth;
  if (!cols || !colW) return;
  const gap = gridGap();
  // rhythm: even with all-landscape sets, every third tile goes double-width
  // so the collage mixes tile shapes; portrait images always stay single
  const idx = [...lbGrid.children].indexOf(btn);
  const wide = cols > 1 && aspect > 1.45 && (idx % 3 === 0 || aspect > 2.4);
  btn.classList.toggle("wide", wide);
  const w = wide ? colW * 2 + gap : colW;
  const h = w / aspect;
  btn.style.gridRowEnd = "span " + Math.max(1, Math.ceil((h + gap) / (GRID_ROW + gap)));
}

function resizeAllThumbs() {
  [...lbGrid.children].forEach(sizeThumb);
}

let resizeTimer;
window.addEventListener("resize", () => {
  if (!lb.classList.contains("open") || !lbPanel.classList.contains("mode-grid")) return;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeAllThumbs, 150);
});

/* shuffle with FLIP animation — tiles glide to their new spots */
function shuffleGrid() {
  const tiles = [...lbGrid.children];
  if (tiles.length < 2) return;
  const first = new Map(tiles.map(t => [t, t.getBoundingClientRect()]));
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  tiles.forEach(t => lbGrid.appendChild(t));
  current.shots = tiles.map(t => t.dataset.file);
  tiles.forEach((t, i) => {
    t.querySelector(".lb-thumb-no").textContent = (i + 1) + " / " + tiles.length;
  });
  resizeAllThumbs();
  if (reduceMotion) return;
  requestAnimationFrame(() => {
    tiles.forEach(t => {
      const a = first.get(t), b = t.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      t.classList.remove("flip");
      t.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        t.classList.add("flip");
        t.style.transform = "";
        t.addEventListener("transitionend", () => t.classList.remove("flip"), { once: true });
      });
    });
  });
}

function showImage() {
  const shots = current.shots;
  const fig = lbStage.querySelector("figure");
  const empty = lbStage.querySelector(".lb-empty");
  if (empty) empty.remove();

  if (shots.length === 0) {
    fig.style.display = "none";
    lbPrev.disabled = lbNext.disabled = true;
    lbCounter.textContent = "0 / 0";
    const div = document.createElement("div");
    div.className = "lb-empty";
    div.innerHTML = "Screenshots for this project are being prepared.<br><br>" +
      "<code>gallery/" + current.project.slug + "/</code>";
    lbStage.appendChild(div);
    return;
  }

  fig.style.display = "flex";
  const file = shots[current.index];
  lbImg.src = "/gallery/" + current.project.slug + "/" + encodeURIComponent(file);
  lbImg.alt = current.project.name + " — screenshot " + (current.index + 1);
  if (!reduceMotion && lbImg.animate) {
    lbImg.animate(
      [{ opacity: 0, transform: "translateX(14px)" }, { opacity: 1, transform: "none" }],
      { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }
  lbCounter.textContent = (current.index + 1) + " / " + shots.length;
  lbPrev.disabled = current.index === 0;
  lbNext.disabled = current.index === shots.length - 1;
}

function step(delta) {
  const shots = current.shots;
  const next = current.index + delta;
  if (next < 0 || next >= shots.length) return;
  current.index = next;
  resetZoom();
  showImage();
}

lbPrev.addEventListener("click", () => step(-1));
lbNext.addEventListener("click", () => step(1));
lbBack.addEventListener("click", showGrid);
lbShuffle.addEventListener("click", shuffleGrid);

/* click the large image to magnify; move the cursor to pan */
function resetZoom() {
  lbImg.classList.remove("zoomed");
  lbImg.style.transformOrigin = "";
}

lbImg.addEventListener("click", e => {
  if (!lbImg.classList.contains("zoomed")) {
    const r = lbImg.getBoundingClientRect();
    lbImg.style.transformOrigin =
      ((e.clientX - r.left) / r.width) * 100 + "% " + ((e.clientY - r.top) / r.height) * 100 + "%";
    lbImg.classList.add("zoomed");
  } else {
    resetZoom();
  }
});

lbImg.addEventListener("mousemove", e => {
  if (!lbImg.classList.contains("zoomed")) return;
  const r = lbStage.getBoundingClientRect();
  lbImg.style.transformOrigin =
    Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)) + "% " +
    Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) + "%";
});

function closeLightbox() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  resetZoom();
  lbImg.src = "";
}

lb.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeLightbox));

document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  const zoomMode = lbPanel.classList.contains("mode-zoom");
  const shots = current.shots;
  if (e.key === "Escape") {
    if (zoomMode && lbImg.classList.contains("zoomed")) resetZoom();
    else if (zoomMode && shots.length > 0) showGrid();
    else closeLightbox();
  }
  if (zoomMode && e.key === "ArrowLeft") step(-1);
  if (zoomMode && e.key === "ArrowRight") step(1);
});

/* ---------------- scroll reveal ---------------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const io = new IntersectionObserver(
  entries => entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add("in");
      if (en.target.id === "heroStats") animateCounters(en.target);
      io.unobserve(en.target);
    }
  }),
  { threshold: 0.12 }
);

function observeReveal(el) { io.observe(el); }
document.querySelectorAll(".reveal").forEach(observeReveal);

/* ---------------- nav ---------------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => navLinks.classList.remove("open"))
);

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------------- count-up stats ---------------- */
function animateCounters(container) {
  container.querySelectorAll("[data-target]").forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const duration = 1300;
    let start = null;
    function tick(ts) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ---------------- donor marquee ---------------- */
(function buildMarquee() {
  const names = document.querySelector(".donor-names");
  if (!names || reduceMotion) return;
  const track = document.createElement("div");
  track.className = "donor-track";
  track.innerHTML = names.innerHTML + names.innerHTML; // two copies for a seamless loop
  names.innerHTML = "";
  names.classList.add("marquee");
  names.appendChild(track);
})();

renderCards();
