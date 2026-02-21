// =====================
// CATEGORY FILTERS (single-select)
// =====================
const FILTERS = [
  { key: "all", label: "All", icon: "Assets/svg/all.svg" },
  { key: "noodle-soup", label: "Noodle Soup", icon: "Assets/svg/noodle-soup.svg" },
  { key: "rice", label: "Rice", icon: "Assets/svg/rice.svg" },
  { key: "laghman", label: "Laghman", icon: "Assets/svg/laghman.svg" },
  { key: "signature", label: "Signature", icon: "Assets/svg/signature.svg" },
  { key: "cold-dishes", label: "Cold Dishes", icon: "Assets/svg/cold.svg" },
  { key: "rice-noodles", label: "Rice Noodles", icon: "Assets/svg/rice-noodles.svg" },
  { key: "buns-dumplings", label: "Buns & Dumplings", icon: "Assets/svg/dumplings.svg" },
  { key: "charcoal-grill", label: "Charcoal", icon: "Assets/svg/charcoal.svg" },
  { key: "pide", label: "Pide", icon: "Assets/svg/pide.svg" },
  { key: "skewers", label: "Skewers", icon: "Assets/svg/skewers.svg" },
  { key: "salads", label: "Salads", icon: "Assets/svg/salad.svg" },
  { key: "dips", label: "Dips", icon: "Assets/svg/dips.svg" },
  { key: "side-dishes", label: "Side Dishes", icon: "Assets/svg/sides.svg" },
  { key: "desserts", label: "Desserts", icon: "Assets/svg/dessert.svg" },
  { key: "drinks", label: "Drinks", icon: "Assets/svg/drinks.svg" }
];

// Badge colors by type (normalized keys)
const BADGE_TYPES = {
  "LIMITED": "red",
  "BEST VALUE": "gold",
  "BESTSELLER": "gold",
  "POPULAR": "gold",
  "NEW": "blue",
  "SPICY": "orange",
  "REFRESHING": "green",
  "CHEF'S PICK": "gold",
  "CHEF’S PICK": "gold", // curly apostrophe support
  "CHEFS PICK": "gold"
};

// =====================
// DATA
// =====================
let allMeals = [];
let meals = [];

// =====================
// STATE
// =====================
const state = {
  activeFilters: new Set(["all"]), // single-select via Set
  search: ""
};

// =====================
// BRANCH STATE
// =====================
let activeBranch = localStorage.getItem("branch") || "southbank";

// =====================
// DOM
// =====================
const filterChips = document.getElementById("filterChips");
const menuGrid = document.getElementById("menuGrid");
const searchInput = document.getElementById("searchInput");
const resultsText = document.getElementById("resultsText");
const clearBtn = document.getElementById("clearBtn");
const railLeft = document.getElementById("railLeft");
const railRight = document.getElementById("railRight");

// =====================
// HELPERS
// =====================
function normalizeBadgeKey(text) {
  if (!text) return "";
  return String(text)
    .replaceAll("_", " ")
    .replaceAll("’", "'")
    .trim()
    .toUpperCase();
}

function capitalizeWords(str) {
  return String(str)
    .split(/[\s-]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatSpiceOption(s) {
  const map = {
    "non-spicy": "Non-Spicy",
    "mild": "Mild",
    "hot": "Hot",
    "very-hot": "Very Hot"
  };
  return map[s] || capitalizeWords(s);
}

function getSpiceText(meal) {
  const opts = meal.spiceOptions;

  // Backward compatibility if some meals still use "spice"
  if (!opts || !Array.isArray(opts) || opts.length === 0) {
    return meal.spice ? formatSpiceOption(meal.spice) : "—";
  }
  if (opts.length === 1) return formatSpiceOption(opts[0]);
  return opts.map(formatSpiceOption).join(" / ");
}

function typeEmoji(type) {
  if (type === "hot") return "♨️";
  if (type === "cold") return "❄️";
  return "🍽️";
}

function detailIcon(key) {
  const map = { meat: "🥩", spice: "🌶️", allergens: "⚠️", calories: "⚡" };
  return map[key] || "ℹ️";
}

// =====================
// BRANCH: APPLY + UI
// =====================
function setActiveBranchUI() {
  document.querySelectorAll(".branchTab").forEach(btn => {
    const isActive = btn.dataset.branch === activeBranch;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });
}

function applyBranch() {
  meals = allMeals.filter(m => Array.isArray(m.branches) && m.branches.includes(activeBranch));

  // If current category doesn't exist in this branch, reset to all
  if (!state.activeFilters.has("all")) {
    const [active] = state.activeFilters;
    const exists = meals.some(m => m.category === active);
    if (!exists) state.activeFilters = new Set(["all"]);
  }
}

// =====================
// FILTER RAIL RENDER (branch-aware)
// =====================
function renderChips() {
  filterChips.innerHTML = "";

  const available = new Set(meals.map(m => m.category));
  available.add("all");

  FILTERS.forEach(f => {
    const item = document.createElement("div");
    item.className = "filterItem";
    item.dataset.key = f.key;

    const isAvailable = available.has(f.key);
    if (!isAvailable) item.classList.add("disabled");

    item.innerHTML = `
      <img src="${f.icon}" alt="${escapeHtml(f.label)} icon" class="menuIcon" loading="lazy">
      <div class="filterLabel">${escapeHtml(f.label)}</div>
    `;

    if (state.activeFilters.has(f.key)) item.classList.add("active");

    item.addEventListener("click", () => {
      if (!isAvailable) return;
      toggleFilter(f.key);
    });

    filterChips.appendChild(item);
  });
}

// Single-select category filter
function toggleFilter(key) {
  if (key === "all") {
    state.activeFilters = new Set(["all"]);
  } else {
    const alreadyActive = state.activeFilters.has(key);
    state.activeFilters = alreadyActive ? new Set(["all"]) : new Set([key]);
  }
  renderChips();
  renderGrid();
}

// =====================
// MATCHING
// =====================
function matchFilters(meal) {
  if (state.activeFilters.has("all")) return true;
  const [active] = state.activeFilters;
  return meal.category === active;
}

function matchSearch(meal) {
  const q = state.search.trim().toLowerCase();
  if (!q) return true;

  const hay = (
    (meal.name || "") + " " +
    (meal.desc || "") + " " +
    (meal.category || "") + " " +
    (meal.badgeType || "") + " " +
    (meal.details?.meat || "") + " " +
    (meal.details?.allergens || "")
  ).toLowerCase();

  return hay.includes(q);
}

// =====================
// GRID RENDER
// =====================
function renderGrid() {
  menuGrid.innerHTML = "";

  const filtered = meals
    .filter(matchFilters)
    .filter(matchSearch);

  const active = [...state.activeFilters].join(", ");
  const searchNote = state.search.trim() ? ` • search: “${state.search.trim()}”` : "";
  resultsText.textContent = `Showing ${filtered.length} meal(s) • filter: ${active}${searchNote}`;

  filtered.forEach(meal => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.id = meal.id;

    // Badge
    let specialHTML = "";
    if (meal.badgeType) {
      const badgeKey = normalizeBadgeKey(meal.badgeType);
      const badgeColor = BADGE_TYPES[badgeKey] || "gold";

      specialHTML = `
        <div class="specialBadge ${badgeColor}">
          <span class="badgeDot"></span>
          ${escapeHtml(meal.badgeType)}
        </div>
      `;
    }

    // Mini tags (optional)
    const miniArr = [];
    if (Array.isArray(meal.status) && meal.status.length) miniArr.push(meal.status[0]);
    if (Array.isArray(meal.dietary) && meal.dietary.length) miniArr.push(meal.dietary[0]);

    const mini = miniArr
      .slice(0, 2)
      .map(t => `<span class="miniTag"><i>•</i>${escapeHtml(capitalizeWords(t))}</span>`)
      .join("");

    // Overlay data (4 sections only)
    const overlayData = {
      meat: meal.details?.meat ?? "—",
      spice: getSpiceText(meal),
      allergens: meal.details?.allergens ?? "—",
      calories: meal.details?.calories ?? "—"
    };

    const overlayKeys = ["meat", "spice", "allergens", "calories"];
    const overlayDetails = overlayKeys.map((k) => `
      <div class="detail">
        <div class="ico">${detailIcon(k)}</div>
        <div class="txt">
          <div class="k">${escapeHtml(capitalizeWords(k))}</div>
          <div class="v">${escapeHtml(String(overlayData[k]))}</div>
        </div>
      </div>
    `).join("");

    card.innerHTML = `
      <div class="imgWrap">
        <img src="${escapeHtml(meal.image)}" alt="${escapeHtml(meal.name)}" loading="lazy"/>
        ${specialHTML}
        <div class="typeIcon" title="${escapeHtml(meal.type || "")}">${typeEmoji(meal.type)}</div>
      </div>

      <div class="body">
        <div class="nameRow">
          <h3 class="mealName">${escapeHtml(meal.name)}</h3>
          <div class="price">$${Number(meal.price || 0).toFixed(2)}</div>
        </div>
        <p class="desc">${escapeHtml(meal.desc || "")}</p>
        ${mini ? `<div class="miniTags">${mini}</div>` : ``}
      </div>

      <div class="overlay" role="dialog" aria-label="Meal details">
        <div class="overlayTop">
          <div>
            <h3 class="overlayTitle">${escapeHtml(meal.name)}</h3>
          </div>
          <button class="closeX" type="button" aria-label="Close">✕</button>
        </div>

        <div class="overlayGrid">
          ${overlayDetails}
        </div>
      </div>
    `;

    // Open overlay (ignore close button clicks)
    card.addEventListener("click", (e) => {
      if (e.target.classList.contains("closeX")) return;
      closeAllCards();
      card.classList.add("open");
    });

    // Close button
    card.querySelector(".closeX").addEventListener("click", (e) => {
      e.stopPropagation();
      card.classList.remove("open");
    });

    // Click dim area to close
    card.querySelector(".overlay").addEventListener("click", (e) => {
      if (e.target.classList.contains("overlay")) {
        card.classList.remove("open");
      }
    });

    menuGrid.appendChild(card);
  });
}

function closeAllCards() {
  document.querySelectorAll(".card.open").forEach(c => c.classList.remove("open"));
}

// =====================
// LOAD MEALS (correct boot order)
// =====================
async function loadMeals() {
  try {
    const res = await fetch("data/meals.json");
    if (!res.ok) throw new Error("Failed to load data/meals.json");

    allMeals = await res.json();

    setActiveBranchUI();
    applyBranch();
    renderChips();
    renderGrid();
  } catch (err) {
    console.error(err);
    if (resultsText) {
      resultsText.textContent =
        "Menu failed to load. Use Live Server + check data/meals.json path.";
    }
  }
}

// =====================
// EVENTS
// =====================

// Branch tabs (event delegation)
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".branchTab");
  if (!btn) return;

  const next = btn.dataset.branch;
  if (next === activeBranch) return;

  activeBranch = next;
  localStorage.setItem("branch", activeBranch);

  setActiveBranchUI();
  applyBranch();
  renderChips();
  renderGrid();
});

// Search
searchInput?.addEventListener("input", () => {
  state.search = searchInput.value;
  renderGrid();
});

// Clear filters
clearBtn?.addEventListener("click", () => {
  state.activeFilters = new Set(["all"]);
  state.search = "";
  if (searchInput) searchInput.value = "";
  renderChips();
  renderGrid();
});

// Escape closes overlays
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllCards();
});

// Wheel scroll rail (desktop)
filterChips?.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    filterChips.scrollLeft += e.deltaY;
  }
}, { passive: false });

// Rail arrows
if (railLeft && railRight && filterChips) {
  railLeft.addEventListener("click", () => {
    filterChips.scrollBy({ left: -150, behavior: "smooth" });
  });
  railRight.addEventListener("click", () => {
    filterChips.scrollBy({ left: 150, behavior: "smooth" });
  });
}

// =====================
// INIT
// =====================
loadMeals();
