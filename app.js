const totalPages = 30;
const pages = Array.from({ length: totalPages }, (_, index) => {
  const page = index + 1;
  return {
    page,
    src: `assets/pages/page-${String(page).padStart(2, "0")}.jpg`,
  };
});

const catalogScenes = document.querySelector("#catalogScenes");
const sideNav = document.querySelector("#sideNav");
const thumbGrid = document.querySelector("#thumbGrid");
const pageStatus = document.querySelector("#pageStatus");
const progress = document.querySelector("#scrollProgress");
const overview = document.querySelector("#overview");
const overviewToggle = document.querySelector("#overviewToggle");
const overviewClose = document.querySelector("#overviewClose");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxClose = document.querySelector("#lightboxClose");
const prevPage = document.querySelector("#prevPage");
const nextPage = document.querySelector("#nextPage");

let activePage = 1;

function pageLabel(page) {
  return `${String(page).padStart(2, "0")} / ${totalPages}`;
}

function goToPage(page) {
  const clamped = Math.max(1, Math.min(totalPages, page));
  document.querySelector(`#page-${clamped}`)?.scrollIntoView({ behavior: "smooth" });
}

function setActivePage(page) {
  activePage = page;
  pageStatus.textContent = pageLabel(page);

  document.querySelectorAll(".side-nav a").forEach((link) => {
    link.classList.toggle("is-active", Number(link.dataset.page) === page);
  });
}

function openOverview() {
  overview.classList.add("is-open");
  overview.setAttribute("aria-hidden", "false");
  overviewClose.focus();
}

function closeOverview() {
  overview.classList.remove("is-open");
  overview.setAttribute("aria-hidden", "true");
  overviewToggle.focus();
}

function openLightbox(src, page) {
  lightboxImage.src = src;
  lightboxImage.alt = `Auqood catalog page ${page}`;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
}

function buildCatalog() {
  pages.slice(1).forEach(({ page, src }) => {
    const section = document.createElement("section");
    section.id = `page-${page}`;
    section.className = "catalog-scene scene";
    section.dataset.page = page;
    section.innerHTML = `
      <div class="spread-wrap">
        <figure class="spread">
          <img src="${src}" alt="Auqood catalog page ${page}" loading="lazy" decoding="async" />
          <button type="button" aria-label="تكبير الصفحة ${page}" data-lightbox="${src}"></button>
          <figcaption class="page-badge">${pageLabel(page)}</figcaption>
        </figure>
      </div>
    `;
    catalogScenes.append(section);
  });

  pages.forEach(({ page, src }) => {
    const dot = document.createElement("a");
    dot.href = `#page-${page}`;
    dot.dataset.page = page;
    dot.setAttribute("aria-label", `Page ${page}`);
    sideNav.append(dot);

    const thumb = document.createElement("a");
    thumb.className = "thumb";
    thumb.href = `#page-${page}`;
    thumb.innerHTML = `
      <img src="${src}" alt="Auqood catalog page ${page} thumbnail" loading="lazy" decoding="async" />
      <span>${pageLabel(page)}</span>
    `;
    thumb.addEventListener("click", () => closeOverview());
    thumbGrid.append(thumb);
  });
}

function bindEvents() {
  window.addEventListener(
    "scroll",
    () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    },
    { passive: true },
  );

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      const page = Number(visible.target.dataset.page);
      setActivePage(page);

      document.querySelectorAll(".scene").forEach((scene) => {
        scene.classList.toggle("is-active", scene === visible.target);
      });
    },
    { threshold: [0.36, 0.52, 0.68], rootMargin: "-18% 0px -28% 0px" },
  );

  document.querySelectorAll(".scene").forEach((scene) => observer.observe(scene));

  overviewToggle.addEventListener("click", openOverview);
  overviewClose.addEventListener("click", closeOverview);
  overview.addEventListener("click", (event) => {
    if (event.target === overview) closeOverview();
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  catalogScenes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lightbox]");
    if (!button) return;
    openLightbox(button.dataset.lightbox, Number(button.closest(".scene").dataset.page));
  });

  prevPage.addEventListener("click", () => goToPage(activePage - 1));
  nextPage.addEventListener("click", () => goToPage(activePage + 1));

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox.classList.contains("is-open")) closeLightbox();
      if (overview.classList.contains("is-open")) closeOverview();
    }

    if (event.key === "ArrowDown" || event.key === "ArrowLeft") goToPage(activePage + 1);
    if (event.key === "ArrowUp" || event.key === "ArrowRight") goToPage(activePage - 1);
  });
}

buildCatalog();
bindEvents();
setActivePage(1);
