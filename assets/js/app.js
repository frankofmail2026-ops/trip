const grid = document.querySelector("#destination-grid");
const summary = document.querySelector("#result-summary");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const seasonSelect = document.querySelector("#season-select");
const favoriteFilter = document.querySelector("#favorite-filter");
const favoriteCount = document.querySelector("#favorite-count");

const state = {
  query: "",
  category: "all",
  season: "all",
  favoritesOnly: false
};

function renderCategoryFilters() {
  const container = document.querySelector("#category-filters");
  container.innerHTML = Object.entries(CATEGORY_LABELS)
    .map(([value, label]) => `
      <button class="chip ${value === state.category ? "active" : ""}" type="button" data-category="${value}" aria-pressed="${value === state.category}">
        ${label}
      </button>
    `)
    .join("");
}

function matchesFilters(destination) {
  const haystack = [
    destination.name,
    destination.province,
    destination.city,
    destination.categoryLabel,
    destination.summary,
    ...destination.tags
  ].join(" ").toLowerCase();
  const categoryMatches = state.category === "all" || destination.category === state.category;
  const seasonMatches = state.season === "all" || destination.seasons.includes(state.season);
  const favoriteMatches = !state.favoritesOnly || getFavorites().includes(destination.id);
  return haystack.includes(state.query.toLowerCase()) && categoryMatches && seasonMatches && favoriteMatches;
}

function cardTemplate(destination) {
  const isFavorite = getFavorites().includes(destination.id);
  return `
    <article class="destination-card">
      <div class="card-media">
        <a href="detail.html?id=${destination.id}" tabindex="-1" aria-hidden="true">
          <img src="${destination.image}" alt="${destination.name}风景" loading="lazy" />
        </a>
        <span class="card-category">${destination.categoryLabel}</span>
        <button class="favorite-button ${isFavorite ? "active" : ""}" type="button" data-favorite="${destination.id}" aria-label="${isFavorite ? "取消收藏" : "收藏"}${destination.name}" aria-pressed="${isFavorite}">${isFavorite ? "♥" : "♡"}</button>
      </div>
      <div class="card-body">
        <p class="card-location">${destination.province.toUpperCase()} · ${destination.city}</p>
        <a href="detail.html?id=${destination.id}" aria-label="查看${destination.name}详细攻略">
          <div class="card-title-row"><h3>${destination.name}</h3><span aria-hidden="true">→</span></div>
          <p class="card-summary">${destination.summary}</p>
        </a>
        <div class="tag-list">${destination.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
        <div class="card-meta">
          <div><small>建议行程</small><strong>${destination.days}</strong></div>
          <div><small>参考预算</small><strong>${destination.budget}</strong></div>
          <div><small>推荐季节</small><strong>${destination.seasons.join(" · ")}</strong></div>
        </div>
      </div>
    </article>
  `;
}

function installImageFallbacks() {
  grid.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      image.style.display = "none";
      image.parentElement.setAttribute("aria-label", `${image.alt}图片暂不可用`);
    }, { once: true });
  });
}

function renderDestinations() {
  const filtered = DESTINATIONS.filter(matchesFilters);
  grid.innerHTML = filtered.map(cardTemplate).join("");
  grid.hidden = filtered.length === 0;
  emptyState.hidden = filtered.length !== 0;
  summary.textContent = state.favoritesOnly
    ? `收藏夹中有 ${filtered.length} 个符合条件的目的地`
    : `共找到 ${filtered.length} 个目的地`;
  installImageFallbacks();
  updateFavoriteUI();
}

function updateFavoriteUI() {
  const count = getFavorites().length;
  favoriteCount.textContent = count;
  favoriteFilter.setAttribute("aria-pressed", state.favoritesOnly.toString());
}

function clearFilters() {
  state.query = "";
  state.category = "all";
  state.season = "all";
  state.favoritesOnly = false;
  searchInput.value = "";
  seasonSelect.value = "all";
  renderCategoryFilters();
  renderDestinations();
}

document.querySelector("#category-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategoryFilters();
  renderDestinations();
});

document.querySelector("#hero-search").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = searchInput.value.trim();
  renderDestinations();
  document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value.trim();
  renderDestinations();
});

seasonSelect.addEventListener("change", () => {
  state.season = seasonSelect.value;
  renderDestinations();
});

favoriteFilter.addEventListener("click", () => {
  state.favoritesOnly = !state.favoritesOnly;
  renderDestinations();
  document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  toggleFavorite(button.dataset.favorite);
  renderDestinations();
});

document.querySelector("#clear-filters").addEventListener("click", clearFilters);
document.querySelector("#empty-clear").addEventListener("click", clearFilters);

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", (!isOpen).toString());
  mainNav.classList.toggle("open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mainNav.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  mainNav.classList.remove("open");
  document.body.classList.remove("menu-open");
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderCategoryFilters();
renderDestinations();

