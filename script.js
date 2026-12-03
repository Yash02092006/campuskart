/* ══════════════════════════════════════════════════════════════
   CAMPUSKART — Main Application Controller (script.js)
   Multi-Campus Marketplace | Vanilla JS | Light & Dark Theme
   ══════════════════════════════════════════════════════════════ */

const PICKUP_LOCATIONS = [
  "University Main Gate",
  "Academic Block",
  "Library Block",
  "Food Court",
  "Hostel",
  "Sports Complex",
  "Other",
];

const CATEGORIES = [
  { name: "Books",             icon: "book-open" },
  { name: "Electronics",       icon: "monitor"   },
  { name: "Stationery",        icon: "pen-tool"  },
  { name: "Furniture",         icon: "armchair"  },
  { name: "Sports",            icon: "bike"      },
  { name: "Hostel Essentials", icon: "home"      },
  { name: "Clothing",          icon: "shirt"     },
  { name: "Other",             icon: "package"   },
];

const CATEGORY_FALLBACKS = {
  Books:              "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&h=450&fit=crop",
  Electronics:        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=450&fit=crop",
  Stationery:         "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=450&fit=crop",
  Furniture:          "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=450&fit=crop",
  Sports:             "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=450&fit=crop",
  "Hostel Essentials":"https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&h=450&fit=crop",
  Clothing:           "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=450&fit=crop",
  Other:              "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=450&fit=crop",
};

/* Development-only fixtures used solely when Supabase is not yet configured.
   Never mixed with or inserted into a live Supabase database. */
const DEV_FIXTURES = [
  {
    id: "p1",
    sellerId: "dev-1",
    campus: "lpu",
    title: "Engineering Mathematics (3rd Ed.) by R.D. Sharma",
    category: "Books",
    price: 250,
    originalPrice: 850,
    condition: "Good",
    description:
      "Complete Engineering Maths covering calculus, linear algebra and differential equations. Some pencil marks in first 50 pages, rest is clean.",
    seller: "Arjun Mehta",
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "p2",
    sellerId: "dev-2",
    campus: "lpu",
    title: "Casio FX-991EX Scientific Calculator",
    category: "Electronics",
    price: 650,
    originalPrice: 1200,
    condition: "Like New",
    description:
      "Casio FX-991EX Classwiz with 552 functions. Barely used for one semester. All keys working perfectly with slide-on cover included.",
    seller: "Priya Nair",
    pickupLocation: "Academic Block",
    image: "https://images.unsplash.com/photo-1564939558297-fc396f18e5c7?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p3",
    sellerId: "dev-3",
    campus: "lpu",
    title: "HP Monitor Stand & Laptop Riser (Adjustable)",
    category: "Electronics",
    price: 350,
    originalPrice: 700,
    condition: "Like New",
    description:
      "Adjustable aluminium laptop stand, fits 10–16 inch laptops. Foldable and portable. Bought 3 months ago.",
    seller: "Vikram Singh",
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: "p4",
    sellerId: "dev-4",
    campus: "lpu",
    title: "Redragon K552 Mechanical Keyboard (Red Switches)",
    category: "Electronics",
    price: 900,
    originalPrice: 1800,
    condition: "Good",
    description:
      "Compact TKL mechanical keyboard with Outemu Red switches and RGB backlight. Used for 6 months for coding. All keys working.",
    seller: "Sneha Reddy",
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: "p5",
    sellerId: "dev-5",
    campus: "lpu",
    title: "Wooden Study Table with Drawer (Foldable)",
    category: "Furniture",
    price: 1200,
    originalPrice: 2500,
    condition: "Good",
    description:
      "Solid wood study table 90×60 cm with one drawer and a small shelf for books. Foldable legs for easy transport.",
    seller: "Mohammed Irfan",
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 7,
  },
  {
    id: "p6",
    sellerId: "dev-6",
    campus: "lpu",
    title: "Wildcraft Backpack 35L (Campus Series)",
    category: "Hostel Essentials",
    price: 400,
    originalPrice: 1100,
    condition: "Good",
    description:
      "Wildcraft Campus 35L backpack in grey/blue. Multiple compartments, padded laptop sleeve, rain cover included.",
    seller: "Anjali Kulkarni",
    pickupLocation: "University Main Gate",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: "p7",
    sellerId: "dev-7",
    campus: "lpu",
    title: "HC Verma – Concepts of Physics (Vol. 1 & 2)",
    category: "Books",
    price: 300,
    originalPrice: 700,
    condition: "Used",
    description:
      "Both volumes of HC Verma. Some pencil notes, spine is intact. Selling as a set only.",
    seller: "Rohan Verma",
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: "p8",
    sellerId: "dev-8",
    campus: "lpu",
    title: "boAt Rockerz 450 Bluetooth Headphones",
    category: "Electronics",
    price: 750,
    originalPrice: 1500,
    condition: "Like New",
    description:
      "Over-ear wireless headphones, 15 hours battery life, foldable design. Only 2 months old with original charging cable.",
    seller: "Kavitha Rajan",
    pickupLocation: "Food Court",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p9",
    sellerId: "dev-9",
    campus: "lpu",
    title: "Hero Sprint 26T Mountain Bicycle",
    category: "Sports",
    price: 2500,
    originalPrice: 6500,
    condition: "Good",
    description:
      "Hero Sprint 26-inch MTB with 21-speed Shimano gears. Disc brakes, alloy rims, recently serviced.",
    seller: "Deepak Patel",
    pickupLocation: "Sports Complex",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "p10",
    sellerId: "dev-10",
    campus: "lpu",
    title: "Plastic Drawer Storage Organiser (3-tier)",
    category: "Hostel Essentials",
    price: 200,
    originalPrice: 550,
    condition: "Good",
    description:
      "3-drawer plastic storage unit for organising stationery, clothes and snacks in hostel rooms.",
    seller: "Pooja Sharma",
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 6,
  },
  {
    id: "p11",
    sellerId: "dev-11",
    campus: "lpu",
    title: "Staedtler Compass Drawing Instruments Set",
    category: "Stationery",
    price: 150,
    originalPrice: 420,
    condition: "Like New",
    description:
      "Engineering drawing set with compass, divider, set squares, protractor and pencils in metal case.",
    seller: "Nidhi Joshi",
    pickupLocation: "Academic Block",
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 8,
  },
  {
    id: "p12",
    sellerId: "dev-12",
    campus: "lpu",
    title: "Philips Student Desk Lamp (USB + AC)",
    category: "Hostel Essentials",
    price: 300,
    originalPrice: 800,
    condition: "Like New",
    description:
      "LED desk lamp with adjustable neck, brightness modes, and USB charging port on base.",
    seller: "Ramesh Gupta",
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: "p13",
    sellerId: "dev-13",
    campus: "lpu",
    title: "Introduction to Algorithms (CLRS) – 3rd Edition",
    category: "Books",
    price: 550,
    originalPrice: 1800,
    condition: "Good",
    description:
      "Classic algorithms textbook by Cormen, Leiserson, Rivest and Stein. Some highlighting in first 6 chapters.",
    seller: "Aditya Kumar",
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p14",
    sellerId: "dev-14",
    campus: "lpu",
    title: "Cricket Kit – Bat, Pads and Gloves",
    category: "Sports",
    price: 1800,
    originalPrice: 4500,
    condition: "Used",
    description:
      "Full junior cricket kit: SG English Willow bat (grade 2), padded gloves and batting pads.",
    seller: "Suresh Babu",
    pickupLocation: "Sports Complex",
    image: "https://images.unsplash.com/photo-1540747913346-19378fe8ef19?w=600&h=450&fit=crop",
    status: "ACTIVE",
    featured: false,
    createdAt: Date.now() - 86400000 * 9,
  },
];

window.DEV_FIXTURES = DEV_FIXTURES;

/* ─────────────────────────────────────
   APP STATE
───────────────────────────────────── */
let currentPage       = "home";
let previousPage      = "home";
let currentProduct    = null;
let selectedCampusId  = "lpu";

let products          = [];
let myListings        = [];
let wishlistItems     = [];
let wishlistIds       = [];
let conversations     = [];
let activeConvId      = null;
let realtimeCleanup   = null;

let activeFilters = {
  campus:          "lpu",
  categories:      [],
  conditions:      [],
  pickupLocations: [],
  priceMin:        null,
  priceMax:        null,
  sort:            "newest",
  search:          "",
};

/* Search Autocomplete State */
const _searchState = {
  desktop: { timer: null, activeIndex: -1, items: [], query: "" },
  mobile:  { timer: null, activeIndex: -1, items: [], query: "" },
};

/* ─────────────────────────────────────
   HELPERS (XSS, Icons, Storage, Theme)
───────────────────────────────────── */

function safeCreateIcons() {
  try {
    if (typeof lucide !== "undefined" && lucide.createIcons) {
      lucide.createIcons();
    }
  } catch {}
}

function esc(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : String(str);
  return d.innerHTML;
}

function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function imgFallback(el, category) {
  el.onerror = null;
  el.src = CATEGORY_FALLBACKS[category] || CATEGORY_FALLBACKS.Other;
}

function formatTimeAgo(ms) {
  if (!ms) return "";
  const diff = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ms).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

/* ─── Theme Toggle (Persisted in localStorage) ─── */
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  try { localStorage.setItem("campuskart_theme", isDark ? "dark" : "light"); } catch {}

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  ["theme-toggle-desktop", "theme-toggle-mobile"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  });
  safeCreateIcons();
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(current === "dark" ? "light" : "dark");
}

/* ─── Campus Selectors ─── */
function populateCampusSelectors() {
  const campuses = window.CK_CAMPUS.list();
  const optionsHtml = campuses.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("");

  const homeSel = document.getElementById("home-campus-select");
  if (homeSel) {
    homeSel.innerHTML = optionsHtml;
    homeSel.value = selectedCampusId;
  }

  const exploreSel = document.getElementById("explore-campus-filter");
  if (exploreSel) {
    exploreSel.innerHTML = `<option value="all">All Campuses</option>` + optionsHtml;
    exploreSel.value = activeFilters.campus || selectedCampusId;
  }

  const sellSel = document.getElementById("f-campus");
  if (sellSel) {
    sellSel.innerHTML = optionsHtml;
    const user = window.AUTH && window.AUTH.getCurrentUser();
    sellSel.value = (user && user.campus) || selectedCampusId;
  }

  const editSel = document.getElementById("edit-campus");
  if (editSel) {
    editSel.innerHTML = optionsHtml;
    const user = window.AUTH && window.AUTH.getCurrentUser();
    editSel.value = (user && user.campus) || selectedCampusId;
  }

  const bannerName = document.getElementById("active-campus-banner-name");
  const bannerLoc  = document.getElementById("active-campus-banner-location");
  if (bannerName) bannerName.textContent = window.CK_CAMPUS.getName(selectedCampusId);
  if (bannerLoc)  bannerLoc.textContent  = window.CK_CAMPUS.getLocation(selectedCampusId);
}

function handleCampusChange(campusId) {
  selectedCampusId = campusId || window.CK_CAMPUS.defaultId();
  lsSet("campuskart_selected_campus", selectedCampusId);
  activeFilters.campus = selectedCampusId;

  const bannerName = document.getElementById("active-campus-banner-name");
  const bannerLoc  = document.getElementById("active-campus-banner-location");
  if (bannerName) bannerName.textContent = window.CK_CAMPUS.getName(selectedCampusId);
  if (bannerLoc)  bannerLoc.textContent  = window.CK_CAMPUS.getLocation(selectedCampusId);

  const exploreSel = document.getElementById("explore-campus-filter");
  if (exploreSel) exploreSel.value = selectedCampusId;

  renderHome();
  if (currentPage === "explore") applyFilters();
}

/* ─────────────────────────────────────
   SEARCH & LIVE AUTOCOMPLETE ENGINE
───────────────────────────────────── */
const SEARCH_SYNONYMS = {
  maths:       ["math", "mathematics"],
  math:        ["maths", "mathematics"],
  mathematics: ["math", "maths"],
  calc:        ["calculator", "calculus"],
  calculator:  ["calc"],
  keyb:        ["keyboard"],
  keyboard:    ["keyb"],
  bike:        ["bicycle", "cycle"],
  cycle:       ["bicycle", "bike"],
  bicycle:     ["bike", "cycle"],
  headphone:   ["headphones", "headset"],
  headphones:  ["headphone", "headset"],
  book:        ["books", "textbook", "textbooks"],
  books:       ["book", "textbook", "textbooks"],
  lamp:        ["light"],
  bag:         ["backpack"],
  backpack:    ["bag"],
};

function _normalizeSearchText(str) {
  return String(str || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function _editDistance(a, b) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > 2) return 99;
  const dp = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[al][bl];
}

function _tokenVariants(token) {
  const variants = new Set([token]);
  if (token.length > 3 && token.endsWith("s")) {
    variants.add(token.slice(0, -1));
  }
  if (SEARCH_SYNONYMS[token]) {
    SEARCH_SYNONYMS[token].forEach((v) => variants.add(v));
  }
  return Array.from(variants);
}

function _scoreWordAgainstText(variants, words, fullText) {
  let best = 0;
  for (const variant of variants) {
    if (fullText.includes(variant)) {
      for (const w of words) {
        if (w === variant) best = Math.max(best, 30);
        else if (w.startsWith(variant)) best = Math.max(best, 25);
        else if (w.includes(variant)) best = Math.max(best, 16);
      }
      best = Math.max(best, 14);
    } else if (variant.length >= 4) {
      const maxDist = variant.length >= 7 ? 2 : 1;
      for (const w of words) {
        if (w.length >= 4 && _editDistance(variant, w) <= maxDist) {
          best = Math.max(best, 10);
        }
      }
    }
  }
  return best;
}

function scoreProductSearch(product, rawQuery) {
  const normQuery = _normalizeSearchText(rawQuery);
  if (!normQuery) return { matched: true, score: 0, highlightTerms: [] };

  const title    = _normalizeSearchText(product.title);
  const category = _normalizeSearchText(product.category);
  const desc     = _normalizeSearchText(product.description);

  const titleWords = title.split(/[^a-z0-9]+/).filter(Boolean);
  const catWords   = category.split(/[^a-z0-9]+/).filter(Boolean);
  const descWords  = desc.split(/[^a-z0-9]+/).filter(Boolean);

  const tokens = normQuery.split(" ").filter(Boolean);
  const highlightTerms = new Set();
  let totalScore = 0;

  if (title.includes(normQuery))    totalScore += 50;
  if (category.includes(normQuery)) totalScore += 30;

  for (const token of tokens) {
    const variants = _tokenVariants(token);
    const tScore = _scoreWordAgainstText(variants, titleWords, title);
    const cScore = _scoreWordAgainstText(variants, catWords, category);
    const dScore = _scoreWordAgainstText(variants, descWords, desc);

    const bestTokenScore = Math.max(tScore * 3, cScore * 2, dScore);
    if (bestTokenScore === 0) {
      return { matched: false, score: 0, highlightTerms: [] };
    }
    totalScore += bestTokenScore;
    variants.forEach((v) => { if (v.length >= 2) highlightTerms.add(v); });
  }

  return {
    matched:        true,
    score:          totalScore,
    highlightTerms: Array.from(highlightTerms),
  };
}

function searchProductList(rawQuery, sourceList = products) {
  const norm = _normalizeSearchText(rawQuery);
  if (!norm) return [];
  return sourceList
    .map((product) => {
      const res = scoreProductSearch(product, norm);
      return res.matched ? { product, score: res.score, highlightTerms: res.highlightTerms } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (b.score - a.score) || (b.product.createdAt - a.product.createdAt));
}

function highlightMatchHtml(rawText, terms = []) {
  const text = String(rawText || "");
  if (!terms || terms.length === 0) return esc(text);

  const escapedTerms = terms
    .filter((t) => t && t.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (escapedTerms.length === 0) return esc(text);

  const regex = new RegExp(`(${escapedTerms.join("|")})`, "ig");
  const parts = text.split(regex);
  return parts
    .map((part, idx) => (idx % 2 === 1
      ? `<mark class="search-highlight">${esc(part)}</mark>`
      : esc(part)))
    .join("");
}

function _getSearchDom(mode) {
  if (mode === "mobile") {
    return {
      input: document.getElementById("mobile-search-input"),
      clear: document.getElementById("mobile-search-clear"),
      panel: document.getElementById("mobile-search-suggestions"),
    };
  }
  return {
    input: document.getElementById("nav-search-input"),
    clear: document.getElementById("nav-search-clear"),
    panel: document.getElementById("nav-search-suggestions"),
  };
}

function _updateSearchClearVisibility(mode) {
  const { input, clear } = _getSearchDom(mode);
  if (!input || !clear) return;
  clear.classList.toggle("hidden", input.value.trim().length === 0);
}

function closeSearchSuggestions(mode) {
  const targets = mode ? [mode] : ["desktop", "mobile"];
  targets.forEach((m) => {
    const { input, panel } = _getSearchDom(m);
    _searchState[m].activeIndex = -1;
    if (panel) {
      panel.classList.add("hidden");
      panel.innerHTML = "";
    }
    if (input) {
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
  });
}

function clearSearchInput(mode) {
  const { input } = _getSearchDom(mode);
  if (input) {
    input.value = "";
    input.focus();
  }
  _searchState[mode].items = [];
  _searchState[mode].query = "";
  _updateSearchClearVisibility(mode);
  closeSearchSuggestions(mode);

  const otherMode = mode === "desktop" ? "mobile" : "desktop";
  const other = _getSearchDom(otherMode);
  if (other.input) {
    other.input.value = "";
    _updateSearchClearVisibility(otherMode);
  }

  activeFilters.search = "";
  if (currentPage === "explore") applyFilters();
}

async function runAutocomplete(mode, rawQuery) {
  const { input, panel } = _getSearchDom(mode);
  if (!input || !panel) return;

  const trimmed = _normalizeSearchText(rawQuery);
  _searchState[mode].query = trimmed;
  _searchState[mode].activeIndex = -1;

  if (!trimmed) {
    closeSearchSuggestions(mode);
    return;
  }

  let sourceList = products;
  if (window.API && window.API.isLive()) {
    const liveRes = await window.API.searchLiveProducts(trimmed, selectedCampusId);
    if (liveRes.ok && Array.isArray(liveRes.data)) {
      sourceList = liveRes.data;
    }
  } else {
    sourceList = products.filter((p) => (p.campus || "lpu") === selectedCampusId);
  }

  // Ensure the input hasn't changed since async fetch started
  if (_normalizeSearchText(input.value) !== trimmed) return;

  const ranked = searchProductList(trimmed, sourceList);
  const top = ranked.slice(0, 6);
  _searchState[mode].items = top;

  panel.innerHTML = "";
  if (top.length === 0) {
    panel.innerHTML = `
      <div class="suggestions-empty">
        <p>No matches found for "<strong>${esc(rawQuery.trim())}</strong>"</p>
        <small>Try keywords like "books", "electronics", "keyboard", or "table".</small>
        <div style="display:flex;gap:0.5rem;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="clearSearchInput('${mode}')">Clear search</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="closeSearchSuggestions(); clearFilters(); navigate('explore')">Browse all</button>
        </div>
      </div>
    `;
  } else {
    top.forEach((entry, idx) => {
      const p = entry.product;
      const itemBtn = document.createElement("button");
      itemBtn.type = "button";
      itemBtn.id = `${mode}-suggestion-${idx}`;
      itemBtn.className = "suggestion-item";
      itemBtn.setAttribute("role", "option");
      itemBtn.setAttribute("aria-selected", "false");

      const thumb = p.image || CATEGORY_FALLBACKS[p.category] || CATEGORY_FALLBACKS.Other;
      itemBtn.innerHTML = `
        <img class="suggestion-thumb" src="${esc(thumb)}" alt="" onerror="imgFallback(this,'${esc(p.category)}')" />
        <div class="suggestion-info">
          <div class="suggestion-title">${highlightMatchHtml(p.title, entry.highlightTerms)}</div>
          <div class="suggestion-meta">
            <span>${highlightMatchHtml(p.category, entry.highlightTerms)}</span>
            <span>·</span>
            <span>${esc(p.condition)}</span>
          </div>
        </div>
        <span class="suggestion-price">₹${Number(p.price).toLocaleString("en-IN")}</span>
      `;
      itemBtn.addEventListener("click", () => selectSuggestion(mode, idx));
      panel.appendChild(itemBtn);
    });

    const footer = document.createElement("div");
    footer.className = "suggestions-footer";
    footer.innerHTML = `
      <span>${ranked.length} match${ranked.length === 1 ? "" : "es"}</span>
      <button type="button">${mode === "mobile" ? "View results" : "See all results"} →</button>
    `;
    footer.querySelector("button").addEventListener("click", () => {
      if (mode === "mobile") handleMobileSearch();
      else handleSearch();
    });
    panel.appendChild(footer);
  }

  panel.classList.remove("hidden");
  input.setAttribute("aria-expanded", "true");
}

function selectSuggestion(mode, index) {
  const entry = _searchState[mode].items[index];
  if (!entry) return;
  closeSearchSuggestions();
  if (mode === "mobile") closeMobileMenu();
  openProduct(entry.product.id, entry.product);
}

function _setActiveSuggestion(mode, nextIndex) {
  const state = _searchState[mode];
  const { input, panel } = _getSearchDom(mode);
  if (!input || !panel || state.items.length === 0) return;

  if (nextIndex < -1) nextIndex = state.items.length - 1;
  if (nextIndex >= state.items.length) nextIndex = 0;
  state.activeIndex = nextIndex;

  const optionEls = panel.querySelectorAll(".suggestion-item");
  optionEls.forEach((el, idx) => {
    const active = idx === nextIndex;
    el.classList.toggle("active", active);
    el.setAttribute("aria-selected", String(active));
    if (active) {
      el.scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", el.id);
    }
  });
  if (nextIndex === -1) input.removeAttribute("aria-activedescendant");
}

function _bindSearchControl(mode) {
  const { input } = _getSearchDom(mode);
  if (!input) return;

  input.addEventListener("input", () => {
    _updateSearchClearVisibility(mode);
    const val = input.value;
    if (_searchState[mode].timer) clearTimeout(_searchState[mode].timer);
    if (!val.trim()) {
      closeSearchSuggestions(mode);
      return;
    }
    _searchState[mode].timer = setTimeout(() => {
      runAutocomplete(mode, val);
    }, 180);
  });

  input.addEventListener("focus", () => {
    if (input.value.trim()) {
      runAutocomplete(mode, input.value);
    }
  });

  input.addEventListener("keydown", (e) => {
    const { panel } = _getSearchDom(mode);
    const isOpen = panel && !panel.classList.contains("hidden");

    if (e.key === "ArrowDown") {
      if (!isOpen && input.value.trim()) {
        runAutocomplete(mode, input.value);
      } else if (isOpen && _searchState[mode].items.length > 0) {
        e.preventDefault();
        _setActiveSuggestion(mode, _searchState[mode].activeIndex + 1);
      }
    } else if (e.key === "ArrowUp") {
      if (isOpen && _searchState[mode].items.length > 0) {
        e.preventDefault();
        _setActiveSuggestion(mode, _searchState[mode].activeIndex - 1);
      }
    } else if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        closeSearchSuggestions(mode);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && _searchState[mode].activeIndex >= 0) {
        selectSuggestion(mode, _searchState[mode].activeIndex);
      } else if (mode === "mobile") {
        handleMobileSearch();
      } else {
        handleSearch();
      }
    }
  });
}

function handleSearch() {
  const desk = document.getElementById("nav-search-input");
  const mob  = document.getElementById("mobile-search-input");
  const q    = desk ? desk.value.trim() : "";
  if (mob) { mob.value = q; _updateSearchClearVisibility("mobile"); }
  _updateSearchClearVisibility("desktop");
  closeSearchSuggestions();
  activeFilters.search = q;
  navigate("explore");
}

function handleMobileSearch() {
  const mob  = document.getElementById("mobile-search-input");
  const desk = document.getElementById("nav-search-input");
  const q    = mob ? mob.value.trim() : "";
  if (desk) { desk.value = q; _updateSearchClearVisibility("desktop"); }
  _updateSearchClearVisibility("mobile");
  closeSearchSuggestions();
  closeMobileMenu();
  activeFilters.search = q;
  navigate("explore");
}

/* ─────────────────────────────────────
   RECENTLY VIEWED (Last 10 in localStorage)
───────────────────────────────────── */
function getRecentlyViewed() {
  return lsGet("campuskart_recent_views", []);
}

function recordRecentlyViewed(product) {
  if (!product || !product.id) return;
  const list = getRecentlyViewed().filter((item) => item.id !== product.id);
  list.unshift({
    id:             product.id,
    title:          product.title,
    price:          product.price,
    originalPrice:  product.originalPrice || null,
    condition:      product.condition,
    category:       product.category,
    pickupLocation: product.pickupLocation,
    campus:         product.campus || "lpu",
    image:          product.image || "",
    seller:         product.seller || "Campus Member",
    status:         product.status || "ACTIVE",
    viewedAt:       Date.now(),
  });
  lsSet("campuskart_recent_views", list.slice(0, 10));
}

function clearRecentlyViewed() {
  lsSet("campuskart_recent_views", []);
  renderRecentlyViewed();
  showToast("Recently viewed history cleared.", "info");
}

function renderRecentlyViewed() {
  const section   = document.getElementById("recent-viewed-section");
  const container = document.getElementById("recent-viewed-products");
  if (!section || !container) return;

  const stored = getRecentlyViewed();
  if (stored.length === 0) {
    section.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  const activeMap = {};
  products.forEach((p) => { activeMap[p.id] = p; });

  const resolved = stored
    .map((entry) => activeMap[entry.id] || (window.API.isLive() ? null : entry))
    .filter((p) => p && (!p.status || p.status === "ACTIVE"))
    .slice(0, 10);

  if (resolved.length === 0) {
    section.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  section.classList.remove("hidden");
  renderProducts(container, resolved);
}

/* ─────────────────────────────────────
   NAVIGATION
───────────────────────────────────── */
function navigate(page) {
  closeSearchSuggestions();
  previousPage = currentPage;
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  currentPage = page;
  const target = document.getElementById("page-" + page);
  if (target) {
    target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (page === "home")     renderHome();
  if (page === "explore")  renderExplore();
  if (page === "sell")     prepareSellPage();
  if (page === "wishlist") renderWishlist();
  if (page === "inbox")    renderInbox();
  if (page === "profile")  renderProfile();

  updateWishlistBadge();
  updateInboxBadge();
  safeCreateIcons();
}

function toggleMobileMenu() {
  const menu   = document.getElementById("mobile-menu");
  const burger = document.getElementById("hamburger");
  if (!menu || !burger) return;
  const active = menu.classList.toggle("active");
  burger.classList.toggle("active", active);
  burger.setAttribute("aria-expanded", String(active));
  menu.setAttribute("aria-hidden", String(!active));
}

function closeMobileMenu() {
  const menu   = document.getElementById("mobile-menu");
  const burger = document.getElementById("hamburger");
  if (menu)   { menu.classList.remove("active"); menu.setAttribute("aria-hidden", "true"); }
  if (burger) { burger.classList.remove("active"); burger.setAttribute("aria-expanded", "false"); }
}

/* ─────────────────────────────────────
   DATA LOADING
───────────────────────────────────── */
async function loadProducts() {
  if (window.API && window.API.isLive()) {
    const res = await window.API.getProducts({ campus: "all" });
    if (res.ok && res.data) {
      products = res.data.items || [];
    } else {
      products = [];
      showToast(res.error || "Could not load marketplace listings.", "error");
    }
  } else {
    const res = await window.API.getProducts();
    products = (res.ok && res.data && Array.isArray(res.data.items)) ? res.data.items : [];
  }
  window._ckProducts = products;
}

async function loadWishlist() {
  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    wishlistItems = [];
    wishlistIds   = [];
    updateWishlistBadge();
    return;
  }

  const res = await window.API.getWishlist();
  if (res.ok && res.data && Array.isArray(res.data.items)) {
    wishlistItems = res.data.items;
    wishlistIds   = wishlistItems.map((item) => item.id);
  } else {
    wishlistItems = [];
    wishlistIds   = [];
  }
  updateWishlistBadge();
}

async function loadMyListings() {
  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    myListings = [];
    return;
  }
  const res = await window.API.getMyListings();
  if (res.ok && Array.isArray(res.data)) {
    myListings = res.data;
  } else {
    myListings = [];
  }
}

async function loadConversations() {
  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    conversations = [];
    updateInboxBadge();
    return;
  }
  const res = await window.API.getConversations();
  if (res.ok && Array.isArray(res.data)) {
    conversations = res.data;
  } else {
    conversations = [];
  }
  updateInboxBadge();
}

/* ─────────────────────────────────────
   WISHLIST HELPERS
───────────────────────────────────── */
function isWishlisted(id) {
  return wishlistIds.includes(id);
}

async function toggleWishlist(e, productId) {
  if (e && e.stopPropagation) e.stopPropagation();

  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Sign in to save items to your wishlist.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  if (isWishlisted(productId)) {
    const res = await window.API.removeFromWishlist(productId);
    if (!res.ok) { showToast(res.error || "Could not remove from wishlist.", "error"); return; }
    showToast("Removed from wishlist.", "info");
  } else {
    const res = await window.API.addToWishlist(productId);
    if (!res.ok) { showToast(res.error || "Could not save item.", "error"); return; }
    showToast("Saved to wishlist.", "success");
  }

  await loadWishlist();

  if (currentPage === "home")     renderHome();
  if (currentPage === "explore")  applyFilters();
  if (currentPage === "wishlist") renderWishlist();
  if (currentPage === "product" && currentProduct) renderProductDetail(currentProduct);
}

function updateWishlistBadge() {
  const badge = document.getElementById("wishlist-badge");
  if (!badge) return;
  badge.textContent   = wishlistIds.length;
  badge.style.display = wishlistIds.length > 0 ? "block" : "none";
}

function updateInboxBadge() {
  const badge = document.getElementById("inbox-badge");
  if (!badge) return;
  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  badge.textContent   = totalUnread;
  badge.style.display = totalUnread > 0 ? "block" : "none";
}

/* ─────────────────────────────────────
   PRODUCT CARD BUILDER
───────────────────────────────────── */
function buildProductCard(product, options = {}) {
  const showStatus    = Boolean(options.showStatus);
  const status        = product.status || "ACTIVE";
  const isUnavailable = Boolean(product.unavailable) || status === "REMOVED";

  const card = document.createElement("div");
  card.className = "product-card";
  card.addEventListener("click", (e) => {
    if (e.target.closest(".product-wishlist-btn") || e.target.closest("button")) return;
    if (isUnavailable) {
      showToast("This listing has been removed and is no longer available.", "info");
      return;
    }
    openProduct(product.id, product);
  });

  const discount = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const initials = (product.seller || "C")
    .split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const wishlisted    = isWishlisted(product.id);
  const pickupDisplay = product.pickupLocation || "Campus";
  const campusName    = window.CK_CAMPUS.getName(product.campus || "lpu");
  const campusLoc     = window.CK_CAMPUS.getLocation(product.campus || "lpu");
  const safeTitle     = esc(product.title || "Unavailable Item");
  const safeSeller    = esc(product.seller || "Campus Member");
  const safeCategory  = esc(product.category || "Other");
  const safeCondition = esc(product.condition || "Used");
  const condClass     = (product.condition || "Used").replace(/\s+/g, "-").toLowerCase();

  const imgSrc = isUnavailable
    ? (CATEGORY_FALLBACKS[product.category] || CATEGORY_FALLBACKS.Other)
    : (product.image || CATEGORY_FALLBACKS[product.category] || CATEGORY_FALLBACKS.Other);

  const statusOverlayHtml = showStatus && status !== "ACTIVE"
    ? `<span class="product-status-overlay status-${status.toLowerCase()}">${esc(status === "REMOVED" ? "Removed / Unavailable" : status)}</span>`
    : "";

  card.innerHTML = `
    <div class="product-image-wrap">
      <img
        class="product-image"
        src="${esc(imgSrc)}"
        alt="${safeTitle}"
        loading="lazy"
        onerror="imgFallback(this,'${safeCategory}')"
      />
      ${!isUnavailable ? `<span class="product-condition-badge condition-${condClass}">${safeCondition}</span>` : ""}
      ${statusOverlayHtml}
      <button
        type="button"
        class="product-wishlist-btn ${wishlisted ? "active" : ""}"
        onclick="toggleWishlist(event,'${esc(product.id)}')"
        aria-label="${wishlisted ? "Remove from wishlist" : "Add to wishlist"}"
        title="${wishlisted ? "Remove from wishlist" : "Add to wishlist"}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"
          fill="${wishlisted ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
    </div>
    <div class="product-body">
      <p class="product-category">${safeCategory}</p>
      <h3 class="product-title">${safeTitle}</h3>
      ${!isUnavailable ? `
        <div class="product-price-row">
          <span class="product-price">₹${Number(product.price || 0).toLocaleString("en-IN")}</span>
          ${product.originalPrice ? `<span class="product-original-price">₹${Number(product.originalPrice).toLocaleString("en-IN")}</span>` : ""}
          ${discount ? `<span class="product-discount">${discount}% off</span>` : ""}
        </div>
        <div class="product-pickup-row">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${esc(pickupDisplay)}</span>
        </div>
        <div class="product-seller">
          <div class="seller-avatar" aria-hidden="true">${esc(initials)}</div>
          <div class="seller-info">
            <p class="seller-name">${safeSeller}</p>
            <p class="seller-college" title="${esc(campusName)}, ${esc(campusLoc)}">${esc(campusName)}</p>
          </div>
        </div>
      ` : `<p class="form-hint" style="margin-bottom:0.85rem;">This listing is no longer available on the marketplace.</p>`}
      <div class="product-action">
        ${isUnavailable
          ? `<button type="button" class="btn btn-ghost" style="width:100%;" onclick="toggleWishlist(event,'${esc(product.id)}')">Remove from Wishlist</button>`
          : `<button type="button" class="btn btn-primary view-detail-btn" style="width:100%;">View Details</button>`
        }
      </div>
    </div>
  `;

  const detailBtn = card.querySelector(".view-detail-btn");
  if (detailBtn) {
    detailBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openProduct(product.id, product);
    });
  }

  return card;
}

function renderProducts(container, productList, options = {}) {
  container.innerHTML = "";
  if (!productList || productList.length === 0) return;
  productList.forEach((p) => container.appendChild(buildProductCard(p, options)));
  safeCreateIcons();
}

/* ─────────────────────────────────────
   HOME PAGE
───────────────────────────────────── */
function renderHome() {
  populateCampusSelectors();
  const campusProducts = products.filter((p) => (p.campus || "lpu") === selectedCampusId);

  const catGrid = document.getElementById("home-categories");
  if (catGrid) {
    catGrid.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const count = campusProducts.filter((p) => p.category === cat.name).length;
      const card  = document.createElement("div");
      card.className = "category-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.onclick = () => filterCategory(cat.name);
      card.onkeydown = (e) => { if (e.key === "Enter") filterCategory(cat.name); };
      card.innerHTML = `
        <div class="category-icon"><i data-lucide="${cat.icon}"></i></div>
        <p class="category-name">${esc(cat.name)}</p>
        <p class="category-count">${count} item${count !== 1 ? "s" : ""}</p>
      `;
      catGrid.appendChild(card);
    });
  }

  renderRecentlyViewed();

  const featuredContainer = document.getElementById("featured-products");
  const featuredEmpty     = document.getElementById("featured-empty");
  if (featuredContainer) {
    const featured = campusProducts.filter((p) => p.featured).slice(0, 4);
    renderProducts(featuredContainer, featured);
    if (featuredEmpty) featuredEmpty.classList.toggle("hidden", featured.length > 0);
  }

  const recentContainer = document.getElementById("recent-products");
  const recentEmpty     = document.getElementById("recent-empty");
  if (recentContainer) {
    const recent = [...campusProducts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
    renderProducts(recentContainer, recent);
    if (recentEmpty) recentEmpty.classList.toggle("hidden", recent.length > 0);
  }

  safeCreateIcons();
}

/* ─────────────────────────────────────
   EXPLORE PAGE
───────────────────────────────────── */
function renderExplore() {
  populateCampusSelectors();
  renderCategoryFilterOptions();
  renderPickupFilterOptions();
  applyFilters();
}

function renderCategoryFilterOptions() {
  const container = document.getElementById("category-filter-options");
  if (!container) return;
  container.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const label   = document.createElement("label");
    label.className = "filter-opt";
    const checked = activeFilters.categories.includes(cat.name) ? "checked" : "";
    label.innerHTML = `
      <input type="checkbox" value="${esc(cat.name)}" onchange="applyFilters()" class="category-filter" ${checked} />
      <span>${esc(cat.name)}</span>
    `;
    container.appendChild(label);
  });
}

function renderPickupFilterOptions() {
  const container = document.getElementById("pickup-filter-options");
  if (!container) return;
  container.innerHTML = "";
  PICKUP_LOCATIONS.forEach((loc) => {
    const label   = document.createElement("label");
    label.className = "filter-opt";
    const checked = activeFilters.pickupLocations.includes(loc) ? "checked" : "";
    label.innerHTML = `
      <input type="checkbox" value="${esc(loc)}" onchange="applyFilters()" class="pickup-filter" ${checked} />
      <span>${esc(loc)}</span>
    `;
    container.appendChild(label);
  });
}

function applyFilters() {
  const campusEl = document.getElementById("explore-campus-filter");
  activeFilters.campus = campusEl ? campusEl.value : selectedCampusId;

  activeFilters.categories      = Array.from(document.querySelectorAll(".category-filter:checked")).map((cb) => cb.value);
  activeFilters.conditions      = Array.from(document.querySelectorAll(".condition-filter:checked")).map((cb) => cb.value);
  activeFilters.pickupLocations = Array.from(document.querySelectorAll(".pickup-filter:checked")).map((cb) => cb.value);

  const minEl = document.getElementById("price-min");
  const maxEl = document.getElementById("price-max");
  activeFilters.priceMin = minEl && minEl.value ? Number(minEl.value) : null;
  activeFilters.priceMax = maxEl && maxEl.value ? Number(maxEl.value) : null;

  const sortEl = document.getElementById("sort-select");
  activeFilters.sort = sortEl ? sortEl.value : "newest";

  let filtered = [...products];

  if (activeFilters.campus && activeFilters.campus !== "all") {
    filtered = filtered.filter((p) => (p.campus || "lpu") === activeFilters.campus);
  }
  if (activeFilters.categories.length > 0) {
    filtered = filtered.filter((p) => activeFilters.categories.includes(p.category));
  }
  if (activeFilters.conditions.length > 0) {
    filtered = filtered.filter((p) => activeFilters.conditions.includes(p.condition));
  }
  if (activeFilters.pickupLocations.length > 0) {
    filtered = filtered.filter((p) => activeFilters.pickupLocations.includes(p.pickupLocation));
  }
  if (activeFilters.priceMin !== null) {
    filtered = filtered.filter((p) => p.price >= activeFilters.priceMin);
  }
  if (activeFilters.priceMax !== null) {
    filtered = filtered.filter((p) => p.price <= activeFilters.priceMax);
  }

  let relevanceScores = null;
  if (activeFilters.search) {
    const scored = searchProductList(activeFilters.search, filtered);
    relevanceScores = {};
    scored.forEach((s) => { relevanceScores[s.product.id] = s.score; });
    filtered = scored.map((s) => s.product);
  }

  const condOrder = { New: 0, "Like New": 1, Good: 2, Used: 3 };
  if (activeFilters.sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (activeFilters.sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (activeFilters.sort === "condition") {
    filtered.sort((a, b) => (condOrder[a.condition] ?? 4) - (condOrder[b.condition] ?? 4));
  } else if (relevanceScores) {
    filtered.sort((a, b) => (relevanceScores[b.id] - relevanceScores[a.id]) || (b.createdAt - a.createdAt));
  } else {
    filtered.sort((a, b) => b.createdAt - a.createdAt);
  }

  const titleEl = document.getElementById("explore-title");
  const countEl = document.getElementById("explore-count");
  if (titleEl) {
    if (activeFilters.search) titleEl.textContent = `Results for "${activeFilters.search}"`;
    else if (activeFilters.categories.length === 1) titleEl.textContent = activeFilters.categories[0];
    else titleEl.textContent = "All Products";
  }
  if (countEl) countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`;

  renderActiveFilterChips();

  const grid       = document.getElementById("explore-products");
  const empty      = document.getElementById("explore-empty");
  const emptyTitle = document.getElementById("explore-empty-title");
  const emptyDesc  = document.getElementById("explore-empty-desc");

  if (filtered.length === 0) {
    if (grid)  grid.innerHTML = "";
    if (empty) empty.classList.remove("hidden");
    if (emptyTitle) {
      emptyTitle.textContent = activeFilters.search
        ? `No products matching "${activeFilters.search}"`
        : "No listings found";
    }
    if (emptyDesc) {
      emptyDesc.textContent = activeFilters.search
        ? "Check your spelling, try shorter keywords, or clear filters to see everything."
        : "Try adjusting your filters or list the first item for this campus.";
    }
  } else {
    if (empty) empty.classList.add("hidden");
    if (grid)  renderProducts(grid, filtered);
  }
}

function renderActiveFilterChips() {
  const container = document.getElementById("active-filters");
  if (!container) return;
  container.innerHTML = "";

  const addChip = (label, onRemove) => {
    const chip = document.createElement("div");
    chip.className = "filter-chip";
    const span = document.createElement("span");
    span.textContent = label;
    const btn = document.createElement("button");
    btn.setAttribute("aria-label", "Remove filter: " + label);
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    btn.onclick = onRemove;
    chip.appendChild(span);
    chip.appendChild(btn);
    container.appendChild(chip);
  };

  if (activeFilters.search) {
    addChip(`Search: "${activeFilters.search}"`, () => clearSearchInput("desktop"));
  }
  activeFilters.categories.forEach((cat) =>
    addChip(cat, () => {
      document.querySelectorAll(".category-filter").forEach((cb) => { if (cb.value === cat) cb.checked = false; });
      applyFilters();
    })
  );
  activeFilters.conditions.forEach((cond) =>
    addChip(cond, () => {
      document.querySelectorAll(".condition-filter").forEach((cb) => { if (cb.value === cond) cb.checked = false; });
      applyFilters();
    })
  );
  activeFilters.pickupLocations.forEach((loc) =>
    addChip(loc, () => {
      document.querySelectorAll(".pickup-filter").forEach((cb) => { if (cb.value === loc) cb.checked = false; });
      applyFilters();
    })
  );
  if (activeFilters.priceMin !== null || activeFilters.priceMax !== null) {
    const label = (activeFilters.priceMin !== null && activeFilters.priceMax !== null)
      ? `₹${activeFilters.priceMin}–₹${activeFilters.priceMax}`
      : activeFilters.priceMin !== null ? `Min ₹${activeFilters.priceMin}` : `Max ₹${activeFilters.priceMax}`;
    addChip(label, () => {
      const mn = document.getElementById("price-min");
      const mx = document.getElementById("price-max");
      if (mn) mn.value = "";
      if (mx) mx.value = "";
      applyFilters();
    });
  }
}

function clearFilters() {
  activeFilters = {
    campus: selectedCampusId,
    categories: [],
    conditions: [],
    pickupLocations: [],
    priceMin: null,
    priceMax: null,
    sort: "newest",
    search: "",
  };
  document.querySelectorAll(".category-filter,.condition-filter,.pickup-filter").forEach((cb) => { cb.checked = false; });
  const exploreSel = document.getElementById("explore-campus-filter");
  if (exploreSel) exploreSel.value = selectedCampusId;
  const mn = document.getElementById("price-min"); if (mn) mn.value = "";
  const mx = document.getElementById("price-max"); if (mx) mx.value = "";
  const ss = document.getElementById("sort-select"); if (ss) ss.value = "newest";
  const ni = document.getElementById("nav-search-input");    if (ni) ni.value = "";
  const mi = document.getElementById("mobile-search-input"); if (mi) mi.value = "";
  _updateSearchClearVisibility("desktop");
  _updateSearchClearVisibility("mobile");
  applyFilters();
}

function filterCategory(categoryName) {
  clearFilters();
  activeFilters.categories = [categoryName];
  navigate("explore");
  setTimeout(() => {
    document.querySelectorAll(".category-filter").forEach((cb) => {
      if (cb.value === categoryName) cb.checked = true;
    });
    applyFilters();
  }, 50);
}

function toggleFilterSidebar() {
  const sidebar = document.getElementById("filter-sidebar");
  if (sidebar) sidebar.classList.toggle("active");
}

/* ─────────────────────────────────────
   PRODUCT DETAIL & OPTIONAL CALLING
───────────────────────────────────── */
async function openProduct(productId, fallbackObj = null) {
  let product = products.find((p) => p.id === productId) ||
                wishlistItems.find((p) => p.id === productId) ||
                myListings.find((p) => p.id === productId) ||
                fallbackObj;

  if (!product && window.API && window.API.isLive()) {
    const res = await window.API.getProduct(productId);
    if (res.ok) product = res.data;
  }

  if (!product) {
    showToast("Product not found.", "error");
    return;
  }

  currentProduct = product;
  if (!product.status || product.status === "ACTIVE") {
    recordRecentlyViewed(product);
  }
  navigate("product");
  await renderProductDetail(product);
}

function goBack() {
  const dest = (previousPage === "explore" || previousPage === "product") ? "explore" : "home";
  navigate(dest);
}

async function renderProductDetail(product) {
  const container = document.getElementById("product-detail-content");
  if (!container || !product) return;

  const user     = window.AUTH && window.AUTH.getCurrentUser();
  const isOwner  = Boolean(user && product.sellerId && user.userId === product.sellerId);
  const status   = product.status || "ACTIVE";
  const discount = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;
  const initials = (product.seller || "C")
    .split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const wishlisted = isWishlisted(product.id);
  const campusName = window.CK_CAMPUS.getName(product.campus || "lpu");
  const campusLoc  = window.CK_CAMPUS.getLocation(product.campus || "lpu");

  container.innerHTML = "";

  const backBtn = document.createElement("button");
  backBtn.className = "back-btn";
  backBtn.innerHTML = `<i data-lucide="chevron-left"></i> Back to listings`;
  backBtn.onclick = goBack;
  container.appendChild(backBtn);

  const grid = document.createElement("div");
  grid.className = "product-detail-grid";

  const imageWrap = document.createElement("div");
  const img = document.createElement("img");
  img.className = "product-detail-image";
  img.src = product.image || CATEGORY_FALLBACKS[product.category] || CATEGORY_FALLBACKS.Other;
  img.alt = product.title;
  img.onerror = function () { imgFallback(this, product.category); };
  imageWrap.appendChild(img);

  const info = document.createElement("div");
  info.className = "product-detail-info";
  info.innerHTML = `
    <p class="product-detail-category">${esc(product.category)}${status !== "ACTIVE" ? ` · <span class="status-pill status-${status.toLowerCase()}">${esc(status)}</span>` : ""}</p>
    <h1 class="product-detail-title">${esc(product.title)}</h1>

    <div class="product-detail-price-row">
      <span class="product-detail-price">₹${Number(product.price).toLocaleString("en-IN")}</span>
      ${product.originalPrice ? `<span class="product-detail-original-price">₹${Number(product.originalPrice).toLocaleString("en-IN")}</span>` : ""}
      ${discount ? `<span class="product-detail-discount">${discount}% off</span>` : ""}
    </div>

    <div class="product-detail-meta">
      <div class="product-detail-condition">
        <i data-lucide="shield"></i>
        Condition: <strong>${esc(product.condition)}</strong>
      </div>
      <div class="product-detail-pickup">
        <i data-lucide="map-pin"></i>
        Pickup: <strong>${esc(product.pickupLocation || "Campus")}</strong>
      </div>
    </div>

    <div class="product-detail-description">
      <h4>Description</h4>
      <p>${esc(product.description)}</p>
    </div>

    <div class="product-detail-seller">
      <h4>Seller</h4>
      <div class="seller-detail">
        <div class="seller-detail-avatar">${esc(initials)}</div>
        <div>
          <p class="seller-detail-name">${esc(product.seller || "Campus Member")}</p>
          <p class="seller-detail-college"><i data-lucide="map-pin"></i> ${esc(campusName)} · ${esc(campusLoc)}</p>
        </div>
      </div>
    </div>
  `;

  const actions = document.createElement("div");
  actions.className = "product-detail-actions";

  const chatBtn = document.createElement("button");
  chatBtn.className = "btn btn-primary btn-large";
  chatBtn.style.flex = "2";
  if (isOwner) {
    chatBtn.innerHTML = `<i data-lucide="settings"></i> Manage in Dashboard`;
    chatBtn.onclick = () => navigate("profile");
  } else if (status !== "ACTIVE") {
    chatBtn.disabled = true;
    chatBtn.innerHTML = `<i data-lucide="lock"></i> Listing ${esc(status)}`;
  } else {
    chatBtn.innerHTML = `<i data-lucide="message-square"></i> Chat with Seller`;
    chatBtn.onclick = () => startChatWithSeller(product);
  }
  actions.appendChild(chatBtn);

  const wishBtn = document.createElement("button");
  wishBtn.className = `btn ${wishlisted ? "btn-outline" : "btn-ghost"} btn-large`;
  wishBtn.style.flex = "1";
  wishBtn.innerHTML = `<i data-lucide="heart"></i> ${wishlisted ? "Saved" : "Save"}`;
  wishBtn.onclick = () => toggleWishlist(null, product.id);
  actions.appendChild(wishBtn);

  if (!isOwner && status !== "REMOVED") {
    const reportBtn = document.createElement("button");
    reportBtn.className = "btn btn-ghost btn-large";
    reportBtn.title = "Report listing";
    reportBtn.setAttribute("aria-label", "Report listing");
    reportBtn.innerHTML = `<i data-lucide="flag"></i>`;
    reportBtn.onclick = () => openReportModal(product.id);
    actions.appendChild(reportBtn);
  }

  info.appendChild(actions);
  grid.appendChild(imageWrap);
  grid.appendChild(info);
  container.appendChild(grid);
  safeCreateIcons();

  if (!isOwner && status === "ACTIVE" && user && window.AUTH.isAuthenticated()) {
    const callCheck = await window.API.canCallSeller(product.id);
    if (callCheck.ok && callCheck.data === true) {
      const callBtn = document.createElement("button");
      callBtn.className = "btn btn-outline btn-large";
      callBtn.style.flex = "1";
      callBtn.innerHTML = `<i data-lucide="phone"></i> Call Seller`;
      callBtn.onclick = () => openCallSellerModal(product);
      actions.insertBefore(callBtn, wishBtn);
      safeCreateIcons();
    }
  }
}

async function openCallSellerModal(product) {
  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Please sign in to access optional seller phone calling.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  const titleEl = document.getElementById("contact-modal-title");
  const bodyEl  = document.getElementById("contact-modal-body");
  if (titleEl) titleEl.textContent = "Optional Phone Contact";
  if (!bodyEl) return;

  const initials = (product.seller || "S").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  bodyEl.innerHTML = `
    <div class="contact-seller-info">
      <div class="contact-seller-avatar">${esc(initials)}</div>
      <div class="contact-seller-details">
        <h4>${esc(product.seller || "Seller")}</h4>
        <p>${esc(product.title)}</p>
      </div>
    </div>
    <div id="call-modal-status" class="demo-notice">
      <i data-lucide="shield-check"></i>
      <span>Verifying seller call consent…</span>
    </div>
    <div id="call-modal-result"></div>
    <button type="button" class="btn btn-primary btn-full" onclick="closeModal('contact-modal'); startChatWithSeller(currentProduct);">
      <i data-lucide="message-square"></i> Use In-App Chat Instead
    </button>
  `;
  document.getElementById("contact-modal").classList.remove("hidden");
  safeCreateIcons();

  const res      = await window.API.getSellerContact(product.id);
  const statusEl = document.getElementById("call-modal-status");
  const resultEl = document.getElementById("call-modal-result");

  if (!res.ok) {
    if (statusEl) {
      statusEl.innerHTML = `<i data-lucide="info"></i><span>${esc(res.error || "Phone calling is unavailable for this listing.")}</span>`;
    }
  } else {
    if (statusEl) statusEl.classList.add("hidden");
    const phone = res.data.phone;
    if (resultEl) {
      resultEl.innerHTML = `
        <div class="call-reveal-box">
          <span class="ai-label">Seller Phone Number</span>
          <span class="call-reveal-number">${esc(phone)}</span>
          <a href="tel:${esc(phone)}" class="btn btn-outline btn-full">
            <i data-lucide="phone-call"></i> Dial ${esc(phone)}
          </a>
        </div>
      `;
    }
  }
  safeCreateIcons();
}

/* ─────────────────────────────────────
   REPORT LISTING MODAL
───────────────────────────────────── */
function openReportModal(productId) {
  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Please sign in to report a listing.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const modalBody = document.getElementById("report-modal-body");
  modalBody.innerHTML = `
    <div class="form-group">
      <label for="report-reason">Reason *</label>
      <select id="report-reason" required>
        <option value="">Select a reason</option>
        <option value="misleading">Misleading description</option>
        <option value="suspicious">Suspicious listing</option>
        <option value="price">Incorrect price</option>
        <option value="inappropriate">Inappropriate content</option>
        <option value="other">Other</option>
      </select>
    </div>
    <div class="form-group">
      <label for="report-details">Additional details (optional)</label>
      <textarea id="report-details" rows="3" maxlength="300" placeholder="Describe the issue…"></textarea>
    </div>
    <div style="display:flex;gap:0.75rem;">
      <button type="button" class="btn btn-primary btn-full" onclick="submitReport('${esc(productId)}')">Submit Report</button>
      <button type="button" class="btn btn-ghost" onclick="closeModal('report-modal')" style="flex:1;">Cancel</button>
    </div>
  `;

  document.getElementById("report-modal").classList.remove("hidden");
  const titleEl = document.getElementById("report-modal-title");
  if (titleEl) titleEl.textContent = `Report: ${product.title.length > 36 ? product.title.slice(0, 36) + "…" : product.title}`;
  safeCreateIcons();
}

async function submitReport(productId) {
  const reason  = document.getElementById("report-reason");
  const details = document.getElementById("report-details");
  if (!reason || !reason.value) {
    showToast("Please select a reason.", "error");
    return;
  }

  const res = await window.API.submitReport({
    listingId:   productId,
    reason:      reason.value,
    description: details ? details.value.trim() : "",
  });

  if (!res.ok) {
    showToast(res.error || "Could not submit report.", "error");
    return;
  }

  closeModal("report-modal");
  showToast("Report submitted for administrator review.", "success");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("hidden");
}

/* ─────────────────────────────────────
   SELL PAGE
───────────────────────────────────── */
function prepareSellPage() {
  populateCampusSelectors();
  const user     = window.AUTH && window.AUTH.getCurrentUser();
  const sellerEl = document.getElementById("f-seller");
  const campusEl = document.getElementById("f-campus");
  if (sellerEl) sellerEl.value = user ? user.name : "Sign in required to publish";
  if (campusEl && user && user.campus) campusEl.value = user.campus;
}

function previewImage(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showToast("Please upload a JPG, PNG, or WEBP image.", "error");
    event.target.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast("Image must be smaller than 5 MB.", "error");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const preview     = document.getElementById("image-preview");
    const placeholder = document.getElementById("upload-placeholder");
    const clearBtn    = document.getElementById("clear-image-btn");
    if (preview)     { preview.src = e.target.result; preview.classList.remove("hidden"); }
    if (placeholder) placeholder.classList.add("hidden");
    if (clearBtn)    clearBtn.style.display = "inline-flex";
  };
  reader.readAsDataURL(file);
}

function clearImage() {
  const preview     = document.getElementById("image-preview");
  const placeholder = document.getElementById("upload-placeholder");
  const clearBtn    = document.getElementById("clear-image-btn");
  const input       = document.getElementById("f-image");
  if (preview)     { preview.src = ""; preview.classList.add("hidden"); }
  if (placeholder) placeholder.classList.remove("hidden");
  if (clearBtn)    clearBtn.style.display = "none";
  if (input)       input.value = "";
}

async function submitListing(event) {
  event.preventDefault();

  if (!window.API || !window.API.isLive()) {
    showToast("Publishing requires a live Supabase connection. Configure js/config.js first.", "error");
    return;
  }

  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Please sign in to publish a listing.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  const user           = window.AUTH.getCurrentUser();
  const title          = (document.getElementById("f-title").value || "").trim();
  const category       = document.getElementById("f-category").value;
  const condition      = document.getElementById("f-condition").value;
  const price          = Number(document.getElementById("f-price").value);
  const originalPrice  = document.getElementById("f-original-price").value;
  const description    = (document.getElementById("f-description").value || "").trim();
  const campus         = document.getElementById("f-campus").value || user.campus || "lpu";
  const pickupLocation = document.getElementById("f-pickup").value;
  const fileInput      = document.getElementById("f-image");

  if (!title || !category || !condition || !price || !description || !campus || !pickupLocation) {
    showToast("Please fill in all required fields.", "error");
    return;
  }
  if (price <= 0) {
    showToast("Selling price must be greater than ₹0.", "error");
    return;
  }
  if (originalPrice && Number(originalPrice) <= price) {
    showToast("Original price must be higher than selling price.", "error");
    return;
  }

  const submitBtn = document.querySelector("#sell-form button[type='submit']");
  if (submitBtn) {
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.textContent = "Publishing…";
  }

  try {
    let imagePaths = [];
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (file) {
      showToast("Uploading image…", "info", 5000);
      const uploadRes = await window.API.uploadListingImage(file);
      if (!uploadRes.ok) throw new Error(uploadRes.error || "Image upload failed.");
      imagePaths = [uploadRes.data.path];
    }

    const res = await window.API.createProduct({
      title,
      category,
      condition,
      price,
      originalPrice: originalPrice ? Number(originalPrice) : null,
      description,
      campus,
      pickupLocation,
      imagePaths,
    });
    if (!res.ok) throw new Error(res.error || "Could not publish listing.");

    showToast("Listing published!", "success");
    document.getElementById("sell-form").reset();
    clearImage();
    const descChar = document.getElementById("desc-char");
    if (descChar) descChar.textContent = "0 / 500";

    await Promise.all([loadProducts(), loadMyListings()]);
    navigate("explore");
  } catch (err) {
    showToast(err.message || "Failed to publish listing.", "error");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i data-lucide="upload"></i> Publish Listing`;
      safeCreateIcons();
    }
  }
}

/* ─── AI Smart Listing Helper (Gemini + Rule-Based Fallback) ─── */
let _aiRequestInFlight = false;

function _updateCharCounter(inputId, counterId, maxLen) {
  const el = document.getElementById(inputId);
  const counter = document.getElementById(counterId);
  if (el && counter) counter.textContent = `${el.value.length} / ${maxLen}`;
}

function _bindCharCounter(inputId, counterId, maxLen) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.addEventListener("input", () => _updateCharCounter(inputId, counterId, maxLen));
  _updateCharCounter(inputId, counterId, maxLen);
}

function _setAiStatus(kind, message) {
  const banner = document.getElementById("ai-status-banner");
  if (!banner) return;

  banner.className = "ai-status-banner";
  if (!kind || kind === "hidden") {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }

  const icons = {
    loading: "loader-2",
    success: "check-circle-2",
    warning: "alert-triangle",
    error:   "alert-circle",
  };
  banner.classList.add(`is-${kind}`);
  banner.innerHTML = `<i data-lucide="${icons[kind] || "info"}"></i><span>${esc(message || "")}</span>`;
  safeCreateIcons();
}

function _buildRuleBasedListingSuggestion({ title, category, condition, price, originalPrice, details }) {
  let minPrice;
  let maxPrice;
  let reasoning;

  if (originalPrice && originalPrice > 0) {
    const bands = {
      New:        [0.82, 0.92],
      "Like New": [0.65, 0.75],
      Good:       [0.45, 0.58],
      Used:       [0.30, 0.42],
    };
    const [lo, hi] = bands[condition] || [0.45, 0.58];
    minPrice = Math.max(10, Math.round((originalPrice * lo) / 10) * 10);
    maxPrice = Math.max(minPrice, Math.round((originalPrice * hi) / 10) * 10);
    reasoning = `Estimated from ₹${originalPrice.toLocaleString("en-IN")} original price for "${condition}" condition.`;
  } else if (price && price > 0) {
    minPrice = Math.max(10, Math.round((price * 0.9) / 10) * 10);
    maxPrice = Math.max(minPrice, Math.round((price * 1.05) / 10) * 10);
    reasoning = `Range centered around your ₹${price.toLocaleString("en-IN")} target price for "${condition}" condition.`;
  } else {
    const categoryDefaults = {
      Books:               250,
      Electronics:         1500,
      Stationery:          180,
      Furniture:           1200,
      Sports:              600,
      "Hostel Essentials": 450,
      Clothing:            350,
      Other:               300,
    };
    const multipliers = { New: 1.25, "Like New": 1.0, Good: 0.75, Used: 0.55 };
    const base = (categoryDefaults[category] || 300) * (multipliers[condition] || 0.75);
    minPrice = Math.max(50, Math.round((base * 0.8) / 10) * 10);
    maxPrice = Math.max(minPrice + 50, Math.round((base * 1.2) / 10) * 10);
    reasoning = `Rough baseline estimate for ${category} (${condition}). Add original or target price for a closer estimate.`;
  }

  const condTexts = {
    New:        "Brand new, unused condition.",
    "Like New": "Very good condition with minimal signs of use.",
    Good:       "Well-maintained with normal campus use.",
    Used:       "Used condition with visible wear; please check before buying.",
  };

  const parts = [`${title} (${category}) in ${condition.toLowerCase()} condition.`];
  if (condTexts[condition]) parts.push(condTexts[condition]);
  if (details) parts.push(details);
  if (originalPrice && originalPrice > 0) {
    parts.push(`Original purchase price noted by seller: ₹${originalPrice.toLocaleString("en-IN")}.`);
  }
  parts.push("Available for campus pickup.");

  const description = parts.join(" ").slice(0, 500);
  const tipsByCategory = {
    Books: [
      "Mention the edition, author, and whether pages have markings.",
      "Share photos of the cover and table of contents.",
      "Meet near the library or academic block for quick handover.",
    ],
    Electronics: [
      "Include what comes in the box (charger, cable, case).",
      "Let buyers test basic functionality during campus pickup.",
      "State the item's age clearly if known.",
    ],
  };

  return {
    description,
    suggestedPriceMin: minPrice,
    suggestedPriceMax: maxPrice,
    reasoning,
    tips: tipsByCategory[category] || [
      "Upload clear, well-lit photos of the actual item.",
      "Note any visible wear or included accessories honestly.",
      "Choose a convenient daytime campus spot for pickup.",
    ],
    disclaimer: "Rule-based estimate only — not a verified market price. Review and edit before publishing.",
    source: "fallback",
  };
}

function _renderAiSuggestionResult(suggestion, inputs) {
  const minPrice = Math.round(Number(suggestion.suggestedPriceMin) || 0);
  const maxPrice = Math.max(minPrice, Math.round(Number(suggestion.suggestedPriceMax) || minPrice));
  const recommendedPrice = inputs.price && inputs.price > 0
    ? inputs.price
    : Math.round(((minPrice + maxPrice) / 2) / 10) * 10 || minPrice;

  const priceEl = document.getElementById("ai-suggested-price");
  const discountEl = document.getElementById("ai-discount-pct");
  const reasoningEl = document.getElementById("ai-reasoning-text");
  const priceInputEl = document.getElementById("ai-suggested-price-input");
  const descEl = document.getElementById("ai-description-text");
  const estimateNoteEl = document.getElementById("ai-estimate-note");
  const tipsListEl = document.getElementById("ai-tips-list");
  const tipsHeadingEl = document.getElementById("ai-tips-heading");
  const resultEl = document.getElementById("ai-result");

  if (priceEl) {
    priceEl.textContent = minPrice === maxPrice
      ? `₹${minPrice.toLocaleString("en-IN")}`
      : `₹${minPrice.toLocaleString("en-IN")} – ₹${maxPrice.toLocaleString("en-IN")}`;
  }

  if (discountEl) {
    if (inputs.originalPrice && inputs.originalPrice > recommendedPrice) {
      const pct = Math.round(((inputs.originalPrice - recommendedPrice) / inputs.originalPrice) * 100);
      discountEl.textContent = `${pct}% below original ₹${inputs.originalPrice.toLocaleString("en-IN")}`;
    } else {
      discountEl.textContent = suggestion.source === "gemini"
        ? "AI-estimated student resale range"
        : "Rule-based estimated range";
    }
  }

  if (reasoningEl) {
    if (suggestion.reasoning) {
      reasoningEl.textContent = suggestion.reasoning;
      reasoningEl.classList.remove("hidden");
    } else {
      reasoningEl.textContent = "";
      reasoningEl.classList.add("hidden");
    }
  }

  if (priceInputEl) priceInputEl.value = recommendedPrice > 0 ? String(recommendedPrice) : "";
  if (descEl) {
    descEl.value = (suggestion.description || "").slice(0, 500);
    _updateCharCounter("ai-description-text", "ai-desc-char", 500);
  }
  if (estimateNoteEl && suggestion.disclaimer) {
    const span = estimateNoteEl.querySelector("span");
    if (span) span.textContent = suggestion.disclaimer;
  }

  if (tipsListEl && Array.isArray(suggestion.tips) && suggestion.tips.length > 0) {
    tipsListEl.innerHTML = suggestion.tips.map((tip) => `<li>${esc(tip)}</li>`).join("");
    if (tipsHeadingEl) {
      tipsHeadingEl.textContent = suggestion.source === "gemini"
        ? "AI Selling Tips"
        : "Selling Tips";
    }
  }

  if (resultEl) resultEl.classList.remove("hidden");
  safeCreateIcons();

  window._aiSuggestion = {
    minPrice,
    maxPrice,
    recommendedPrice,
    description: descEl ? descEl.value : suggestion.description,
    source: suggestion.source || "fallback",
  };
}

async function runAiAssistant() {
  if (_aiRequestInFlight) return;

  const title         = (document.getElementById("ai-product")?.value || "").trim();
  const category      = document.getElementById("ai-category")?.value || "";
  const condition     = document.getElementById("ai-condition")?.value || "";
  const rawPrice      = (document.getElementById("ai-price")?.value || "").trim();
  const rawOriginal   = (document.getElementById("ai-original")?.value || "").trim();
  const details       = (document.getElementById("ai-details")?.value || "").trim();

  if (title.length < 2 || !category || !condition) {
    const msg = "Please enter product title (at least 2 chars), category, and condition.";
    _setAiStatus("error", msg);
    showToast(msg, "info");
    return;
  }

  const price = rawPrice ? Number(rawPrice) : null;
  if (rawPrice && (!Number.isFinite(price) || price <= 0 || price > 10000000)) {
    const msg = "Target price must be between ₹1 and ₹1,00,00,000.";
    _setAiStatus("error", msg);
    showToast(msg, "error");
    return;
  }

  const originalPrice = rawOriginal ? Number(rawOriginal) : null;
  if (rawOriginal && (!Number.isFinite(originalPrice) || originalPrice <= 0 || originalPrice > 10000000)) {
    const msg = "Original price must be between ₹1 and ₹1,00,00,000.";
    _setAiStatus("error", msg);
    showToast(msg, "error");
    return;
  }

  const btn = document.getElementById("ai-generate-btn");
  _aiRequestInFlight = true;
  if (btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.innerHTML = `<i data-lucide="loader-2"></i> Generating…`;
    safeCreateIcons();
  }

  const inputs = {
    title:         title.slice(0, 80),
    category,
    condition,
    price:         price ? Math.round(price) : null,
    originalPrice: originalPrice ? Math.round(originalPrice) : null,
    details:       details.slice(0, 300),
  };

  try {
    _setAiStatus("loading", "Generating suggestion with Gemini AI…");
    let suggestion = null;
    let fallbackReason = "";

    if (window.API && typeof window.API.generateListingAi === "function") {
      const res = await window.API.generateListingAi(inputs);
      if (res.ok && res.data) {
        suggestion = res.data;
        _setAiStatus("success", "Generated with Gemini AI — review and edit before applying.");
      } else if (res.fallback) {
        if (res.code === "AUTH_REQUIRED") {
          fallbackReason = "Sign in to use Gemini AI — showing rule-based estimate instead.";
        } else if (res.code === "RATE_LIMITED" || res.code === "GEMINI_QUOTA_EXCEEDED") {
          fallbackReason = "Gemini quota/rate limit reached — showing rule-based estimate instead.";
        } else {
          fallbackReason = "Gemini AI is unavailable right now — showing rule-based estimate instead.";
        }
      } else {
        _setAiStatus("error", res.error || "Please check your inputs and try again.");
        showToast(res.error || "Invalid input.", "error");
        return;
      }
    } else {
      fallbackReason = "Gemini AI client unavailable — showing rule-based estimate.";
    }

    if (!suggestion) {
      suggestion = _buildRuleBasedListingSuggestion(inputs);
      _setAiStatus("warning", fallbackReason);
    }

    _renderAiSuggestionResult(suggestion, inputs);
  } catch {
    const fallbackSuggestion = _buildRuleBasedListingSuggestion(inputs);
    _setAiStatus("warning", "Unexpected error contacting Gemini AI — showing rule-based estimate instead.");
    _renderAiSuggestionResult(fallbackSuggestion, inputs);
  } finally {
    _aiRequestInFlight = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      btn.innerHTML = `<i data-lucide="sparkles"></i> Generate Suggestion`;
      safeCreateIcons();
    }
  }
}

function useAiSuggestion() {
  if (!window._aiSuggestion) return;

  const productName = (document.getElementById("ai-product")?.value || "").trim();
  const category    = document.getElementById("ai-category")?.value || "";
  const condition   = document.getElementById("ai-condition")?.value || "";
  const original    = (document.getElementById("ai-original")?.value || "").trim();
  const editedPrice = (document.getElementById("ai-suggested-price-input")?.value || "").trim();
  const editedDesc  = (document.getElementById("ai-description-text")?.value || "").trim();

  if (productName) document.getElementById("f-title").value = productName;
  if (category)    document.getElementById("f-category").value = category;
  if (condition)   document.getElementById("f-condition").value = condition;
  if (editedPrice && Number(editedPrice) > 0) {
    document.getElementById("f-price").value = editedPrice;
  } else if (window._aiSuggestion.recommendedPrice > 0) {
    document.getElementById("f-price").value = window._aiSuggestion.recommendedPrice;
  }
  if (original)    document.getElementById("f-original-price").value = original;
  if (editedDesc)  document.getElementById("f-description").value = editedDesc.slice(0, 500);
  _updateCharCounter("f-description", "desc-char", 500);

  showToast("Suggestion applied to listing form — review fields before publishing.", "success");
}

/* ─────────────────────────────────────
   WISHLIST PAGE
───────────────────────────────────── */
async function renderWishlist() {
  await loadWishlist();
  const grid      = document.getElementById("wishlist-products");
  const empty     = document.getElementById("wishlist-empty");
  const countText = document.getElementById("wishlist-count-text");

  if (countText) {
    countText.textContent = wishlistItems.length > 0
      ? `${wishlistItems.length} saved item${wishlistItems.length > 1 ? "s" : ""}`
      : "Your saved items";
  }

  if (wishlistItems.length === 0) {
    if (grid)  grid.innerHTML = "";
    if (empty) empty.classList.remove("hidden");
  } else {
    if (empty) empty.classList.add("hidden");
    if (grid)  renderProducts(grid, wishlistItems, { showStatus: true });
  }
}

/* ─────────────────────────────────────
   INBOX & BUYER-SELLER CHAT
───────────────────────────────────── */
async function startChatWithSeller(product) {
  if (!window.API || !window.API.isLive()) {
    showToast("In-app chat requires a live Supabase connection. Configure js/config.js first.", "error");
    return;
  }

  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Please sign in to chat with the seller.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  const res = await window.API.getOrCreateConversation(product);
  if (!res.ok) {
    showToast(res.error || "Could not open chat.", "error");
    return;
  }

  activeConvId = res.data.id;
  await loadConversations();
  navigate("inbox");
}

async function renderInbox() {
  const authed   = window.AUTH && window.AUTH.isAuthenticated();
  const gateEl   = document.getElementById("inbox-auth-gate");
  const layoutEl = document.getElementById("inbox-layout");

  if (!authed) {
    if (gateEl)   gateEl.classList.remove("hidden");
    if (layoutEl) layoutEl.classList.add("hidden");
    return;
  }

  if (gateEl)   gateEl.classList.add("hidden");
  if (layoutEl) layoutEl.classList.remove("hidden");

  await loadConversations();
  renderConversationList();

  if (activeConvId && conversations.some((c) => c.id === activeConvId)) {
    await openConversation(activeConvId);
  } else if (conversations.length > 0 && !activeConvId) {
    await openConversation(conversations[0].id);
  } else {
    document.getElementById("chat-empty-state").classList.remove("hidden");
    document.getElementById("chat-active-view").classList.add("hidden");
  }
}

function renderConversationList() {
  const listEl = document.getElementById("inbox-threads-list");
  if (!listEl) return;

  if (conversations.length === 0) {
    listEl.innerHTML = `<div style="padding:2rem 1rem;text-align:center;color:var(--text-muted);font-size:0.875rem;">No conversations yet. Open any active listing and click "Chat with Seller".</div>`;
    return;
  }

  listEl.innerHTML = "";
  conversations.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `thread-item ${c.id === activeConvId ? "active" : ""}`;
    btn.onclick = () => openConversation(c.id);

    const thumb = c.listingImage || CATEGORY_FALLBACKS.Other;
    btn.innerHTML = `
      <img class="thread-thumb" src="${esc(thumb)}" alt="" onerror="imgFallback(this,'Other')" />
      <div class="thread-info">
        <div class="thread-top">
          <span class="thread-user">${esc(c.otherUserName)}</span>
          <span class="thread-time">${esc(formatTimeAgo(c.lastMessageAt))}</span>
        </div>
        <p class="thread-listing">${esc(c.listingTitle)}</p>
        <div class="thread-meta-row">
          <span class="thread-role-tag">${c.isBuyer ? "Buying" : "Selling"} · ${esc(c.listingStatus || "ACTIVE")}</span>
          ${c.unreadCount > 0 ? `<span class="thread-unread-badge">${c.unreadCount}</span>` : ""}
        </div>
      </div>
    `;
    listEl.appendChild(btn);
  });
}

async function openConversation(convId) {
  activeConvId = convId;
  const conv = conversations.find((c) => c.id === convId);
  if (!conv) return;

  renderConversationList();

  document.getElementById("chat-empty-state").classList.add("hidden");
  document.getElementById("chat-active-view").classList.remove("hidden");

  const headerEl = document.getElementById("chat-header");
  const status   = conv.listingStatus || "ACTIVE";
  headerEl.innerHTML = `
    <div class="chat-header-left">
      <div class="seller-avatar">${esc((conv.otherUserName || "U")[0].toUpperCase())}</div>
      <div class="chat-header-info">
        <h3>${esc(conv.otherUserName)}</h3>
        <p>${esc(conv.listingTitle)} · ₹${Number(conv.listingPrice || 0).toLocaleString("en-IN")}</p>
      </div>
    </div>
    <span class="status-pill status-${status.toLowerCase()}">${esc(status)}</span>
  `;

  const bannerEl = document.getElementById("chat-status-banner");
  const inputEl  = document.getElementById("chat-message-input");
  const sendBtn  = document.getElementById("chat-send-btn");

  const isReadOnly = status === "SOLD" || status === "REMOVED";
  if (status === "RESERVED") {
    bannerEl.textContent = "This listing is marked RESERVED — existing chat remains open for pickup coordination.";
    bannerEl.className = "chat-status-banner";
    bannerEl.classList.remove("hidden");
  } else if (isReadOnly) {
    bannerEl.textContent = `This listing is ${status} — conversation is read-only.`;
    bannerEl.className = "chat-status-banner readonly";
    bannerEl.classList.remove("hidden");
  } else {
    bannerEl.classList.add("hidden");
  }

  inputEl.disabled = isReadOnly;
  sendBtn.disabled = isReadOnly;
  inputEl.placeholder = isReadOnly ? "Chat is read-only for this listing" : "Write a message…";

  await window.API.markConversationRead(convId);
  conv.unreadCount = 0;
  updateInboxBadge();
  renderConversationList();

  await renderChatMessages(convId);
  safeCreateIcons();
}

async function renderChatMessages(convId) {
  const box  = document.getElementById("chat-messages");
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!box || !user) return;

  const res = await window.API.getMessages(convId);
  if (!res.ok) {
    box.innerHTML = `<div class="empty-inline">${esc(res.error || "Could not load messages.")}</div>`;
    return;
  }

  const msgs = res.data || [];
  if (msgs.length === 0) {
    box.innerHTML = `<div class="empty-inline">No messages yet. Say hello to start coordinating pickup!</div>`;
    return;
  }

  box.innerHTML = "";
  msgs.forEach((m) => {
    const mine = m.senderId === user.userId;
    const wrap = document.createElement("div");
    wrap.className = `chat-bubble-wrap ${mine ? "mine" : "theirs"}`;
    wrap.innerHTML = `
      <div class="chat-bubble">${esc(m.body)}</div>
      <span class="chat-bubble-time">${esc(formatTimeAgo(m.createdAt))}</span>
    `;
    box.appendChild(wrap);
  });

  box.scrollTop = box.scrollHeight;
}

async function handleSendMessage(event) {
  event.preventDefault();
  if (!activeConvId) return;

  const input = document.getElementById("chat-message-input");
  const body  = (input.value || "").trim();
  if (!body) return;

  const sendBtn = document.getElementById("chat-send-btn");
  sendBtn.disabled = true;

  try {
    const res = await window.API.sendMessage(activeConvId, body);
    if (!res.ok) {
      showToast(res.error || "Could not send message.", "error");
      return;
    }
    input.value = "";
    await renderChatMessages(activeConvId);
    await loadConversations();
    renderConversationList();
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

function bindChatRealtime() {
  if (realtimeCleanup) { realtimeCleanup(); realtimeCleanup = null; }
  if (!window.API || !window.API.isLive()) return;
  if (!window.AUTH || !window.AUTH.isAuthenticated()) return;

  realtimeCleanup = window.API.subscribeToChatRealtime({
    onMessage: async (newMsg) => {
      await loadConversations();
      if (currentPage === "inbox") {
        renderConversationList();
        if (activeConvId === newMsg.conversation_id) {
          await window.API.markConversationRead(activeConvId);
          await renderChatMessages(activeConvId);
        }
      }
    },
    onConversation: async () => {
      await loadConversations();
      if (currentPage === "inbox") renderConversationList();
    },
  });
}

/* ─────────────────────────────────────
   PROFILE & SELLER DASHBOARD
───────────────────────────────────── */
async function renderProfile() {
  populateCampusSelectors();

  const authed    = window.AUTH && window.AUTH.isAuthenticated();
  const gateEl    = document.getElementById("profile-auth-gate");
  const contentEl = document.getElementById("profile-authenticated-content");

  if (!authed) {
    if (gateEl)    gateEl.classList.remove("hidden");
    if (contentEl) contentEl.classList.add("hidden");
    return;
  }

  if (gateEl)    gateEl.classList.add("hidden");
  if (contentEl) contentEl.classList.remove("hidden");

  const user = window.AUTH.getCurrentUser();
  await Promise.all([loadMyListings(), loadWishlist(), loadConversations()]);

  const initials = (user.name || "C").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  document.getElementById("profile-avatar-initials").textContent = initials;
  document.getElementById("profile-name").textContent            = user.name;
  document.getElementById("profile-campus-display").innerHTML    = `
    <i data-lucide="map-pin"></i>
    <span>${esc(window.CK_CAMPUS.getName(user.campus))}<br /><small>${esc(window.CK_CAMPUS.getLocation(user.campus))}</small></span>
  `;

  const joinedYear = user.createdAt ? new Date(user.createdAt).getFullYear() : 2026;
  document.getElementById("profile-join-display").innerHTML = `<i data-lucide="calendar"></i> Member since ${joinedYear}`;

  document.getElementById("edit-name").value             = user.name || "";
  document.getElementById("edit-campus").value           = user.campus || "lpu";
  document.getElementById("profile-email-display").value = user.email || "";
  document.getElementById("edit-phone").value            = user.contactPhone || "";
  document.getElementById("edit-allow-calls").checked    = Boolean(user.allowCalls);

  document.getElementById("stat-listed").textContent   = myListings.length;
  document.getElementById("stat-wishlist").textContent = wishlistIds.length;
  document.getElementById("stat-chats").textContent    = conversations.length;

  renderSellerDashboard();
  safeCreateIcons();
}

function handleAllowCallsToggle() {
  const allowEl = document.getElementById("edit-allow-calls");
  const phoneEl = document.getElementById("edit-phone");
  if (allowEl && allowEl.checked && phoneEl && !phoneEl.value.trim()) {
    showToast("Enter your phone number to enable optional calling.", "info");
    phoneEl.focus();
  }
}

async function saveProfile() {
  const fullName     = (document.getElementById("edit-name").value || "").trim();
  const campus       = document.getElementById("edit-campus").value;
  const allowCalls   = document.getElementById("edit-allow-calls").checked;
  const contactPhone = (document.getElementById("edit-phone").value || "").trim();

  const res = await window.API.updateMyProfile({ fullName, campus, allowCalls, contactPhone });
  if (!res.ok) {
    showToast(res.error || "Could not save profile.", "error");
    return;
  }

  selectedCampusId = campus || selectedCampusId;
  showToast("Profile settings updated!", "success");
  await renderProfile();
}

async function handleSignOut() {
  if (window.AUTH) await window.AUTH.signOut();
  if (realtimeCleanup) { realtimeCleanup(); realtimeCleanup = null; }
  await onUserSessionUpdated();
  navigate("home");
  showToast("Signed out.", "info");
}

function renderSellerDashboard() {
  const grid  = document.getElementById("profile-listings");
  const empty = document.getElementById("profile-listings-empty");
  if (!grid || !empty) return;

  if (myListings.length === 0) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.innerHTML = "";

  myListings.forEach((item) => {
    const status    = item.status || "ACTIVE";
    const card      = document.createElement("div");
    card.className  = "seller-listing-card";
    const thumb     = item.image || CATEGORY_FALLBACKS[item.category] || CATEGORY_FALLBACKS.Other;
    const isRemoved = status === "REMOVED";

    card.innerHTML = `
      <div class="seller-listing-top">
        <img class="seller-listing-thumb" src="${esc(thumb)}" alt="${esc(item.title)}" onerror="imgFallback(this,'${esc(item.category)}')" />
        <div class="seller-listing-meta">
          <h4>${esc(item.title)}</h4>
          <p class="seller-listing-price">₹${Number(item.price).toLocaleString("en-IN")}</p>
          <span class="status-pill status-${status.toLowerCase()}">${esc(status)}</span>
        </div>
      </div>
      <div class="seller-listing-actions">
        ${!isRemoved && status !== "ACTIVE" ? `<button type="button" class="btn btn-ghost btn-sm" onclick="changeListingStatus('${esc(item.id)}','ACTIVE')">Set Active</button>` : ""}
        ${!isRemoved && status !== "RESERVED" ? `<button type="button" class="btn btn-ghost btn-sm" onclick="changeListingStatus('${esc(item.id)}','RESERVED')">Mark Reserved</button>` : ""}
        ${!isRemoved && status !== "SOLD" ? `<button type="button" class="btn btn-ghost btn-sm" onclick="changeListingStatus('${esc(item.id)}','SOLD')">Mark Sold</button>` : ""}
        ${!isRemoved ? `<button type="button" class="btn btn-danger-outline btn-sm" onclick="changeListingStatus('${esc(item.id)}','REMOVED')">Remove</button>` : `<span class="form-hint" style="margin:0;">Removed listings cannot be restored.</span>`}
      </div>
    `;
    grid.appendChild(card);
  });
}

async function changeListingStatus(listingId, nextStatus) {
  const item = myListings.find((l) => l.id === listingId);
  if (!item) return;

  if (nextStatus === "REMOVED") {
    const ok = window.confirm("Remove this listing? Removed listings cannot be reactivated.");
    if (!ok) return;
  }

  const res = await window.API.updateProductStatus(listingId, nextStatus, item.imagePaths || []);
  if (!res.ok) {
    showToast(res.error || "Could not update listing status.", "error");
    return;
  }

  showToast(`Listing marked ${nextStatus}.`, "success");
  await Promise.all([loadProducts(), loadMyListings(), loadConversations()]);
  renderSellerDashboard();
  document.getElementById("stat-listed").textContent = myListings.length;
}

/* ─────────────────────────────────────
   TOAST
───────────────────────────────────── */
function showToast(message, type = "info", duration = 3500) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const icons = {
    success: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const iconSpan = document.createElement("span");
  iconSpan.className = "toast-icon";
  iconSpan.innerHTML = icons[type] || icons.info;

  const msgSpan = document.createElement("span");
  msgSpan.className = "toast-message";
  msgSpan.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(msgSpan);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-out");
    setTimeout(() => toast.remove(), 260);
  }, duration);
}

/* ─────────────────────────────────────
   AUTH SESSION SYNC & INIT
───────────────────────────────────── */
async function onUserSessionUpdated() {
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (window.UI) window.UI.updateNavbarAuthState(user);
  if (user && user.campus) {
    selectedCampusId = user.campus;
    activeFilters.campus = user.campus;
  }
  await Promise.all([loadProducts(), loadWishlist(), loadMyListings(), loadConversations()]);
  bindChatRealtime();
  populateCampusSelectors();

  if (currentPage === "home")     renderHome();
  if (currentPage === "explore")  renderExplore();
  if (currentPage === "sell")     prepareSellPage();
  if (currentPage === "wishlist") renderWishlist();
  if (currentPage === "inbox")    renderInbox();
  if (currentPage === "profile")  renderProfile();
  safeCreateIcons();
}

document.addEventListener("DOMContentLoaded", () => {
  _bindSearchControl("desktop");
  _bindSearchControl("mobile");

  // Close autocomplete dropdown when clicking outside search boxes
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#nav-search-wrap"))    closeSearchSuggestions("desktop");
    if (!e.target.closest("#mobile-search-wrap")) closeSearchSuggestions("mobile");
  });

  _bindCharCounter("f-description", "desc-char", 500);
  _bindCharCounter("ai-details", "ai-details-char", 300);
  _bindCharCounter("ai-description-text", "ai-desc-char", 500);
});

window.addEventListener("popstate", () => {
  if (currentPage === "product") goBack();
});

(async function init() {
  const savedTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(savedTheme);

  const savedCampus = lsGet("campuskart_selected_campus", null);
  selectedCampusId = savedCampus || window.CK_CAMPUS.defaultId();
  activeFilters.campus = selectedCampusId;

  if (window.AUTH) {
    await window.AUTH.restoreSession();
    window.AUTH.onAuthChange(async (user) => {
      if (window.UI) window.UI.updateNavbarAuthState(user);
      await loadWishlist();
      await loadMyListings();
      await loadConversations();
      bindChatRealtime();
      if (currentPage === "profile") renderProfile();
      if (currentPage === "inbox")   renderInbox();
      safeCreateIcons();
    });
    window.AUTH.onPasswordRecovery(() => {
      if (window.UI) window.UI.openAuthModal("recovery");
    });
  }

  await onUserSessionUpdated();
})();
