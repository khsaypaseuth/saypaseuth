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

function shotLabel(slug) {
  const n = (GALLERY[slug] || []).length;
  return n === 0 ? "Screenshots soon" : n === 1 ? "1 screenshot" : n + " screenshots";
}

function renderCards() {
  grid.innerHTML = "";
  PROJECTS.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "project-card reveal";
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
        <span data-count="${p.slug}">${shotLabel(p.slug)}</span>
        <span class="pc-cta">
          ${p.live ? `<a class="pc-live" href="${p.live}" target="_blank" rel="noopener">View system ↗</a>` : ""}
          <span class="pc-view">Gallery →</span>
        </span>
      </div>`;
    card.addEventListener("click", e => {
      if (e.target.closest(".pc-live")) return; // let the live link navigate
      openLightbox(p);
    });
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(p); }
    });
    grid.appendChild(card);
    observeReveal(card);
  });
}

/* ---------------- gallery manifest ---------------- */
fetch("gallery/gallery.json")
  .then(r => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then(data => {
    GALLERY = data || {};
    document.querySelectorAll("[data-count]").forEach(el => {
      el.textContent = shotLabel(el.dataset.count);
    });
  });

/* ---------------- lightbox ---------------- */
const lb = document.getElementById("lightbox");
const lbTitle = document.getElementById("lbTitle");
const lbMeta = document.getElementById("lbMeta");
const lbStage = document.getElementById("lbStage");
const lbImg = document.getElementById("lbImg");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");
const lbCounter = document.getElementById("lbCounter");
const lbLive = document.getElementById("lbLive");

let current = { project: null, index: 0 };

function openLightbox(project) {
  current = { project, index: 0 };
  lbTitle.textContent = project.name;
  lbMeta.textContent = project.client + " · " + project.funder;
  if (project.live) {
    lbLive.href = project.live;
    lbLive.classList.remove("hidden");
  } else {
    lbLive.classList.add("hidden");
  }
  showImage();
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function showImage() {
  const shots = GALLERY[current.project.slug] || [];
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
  lbImg.src = "gallery/" + current.project.slug + "/" + encodeURIComponent(file);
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
  const shots = GALLERY[current.project?.slug] || [];
  const next = current.index + delta;
  if (next < 0 || next >= shots.length) return;
  current.index = next;
  showImage();
}

lbPrev.addEventListener("click", () => step(-1));
lbNext.addEventListener("click", () => step(1));

function closeLightbox() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lbImg.src = "";
}

lb.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeLightbox));

document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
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
