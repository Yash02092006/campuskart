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
let activeChatMessages = [];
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
  desktop: { timer: null, activeIndex: -1, items: [], query: "", seq: 0 },
  mobile:  { timer: null, activeIndex: -1, items: [], query: "", seq: 0 },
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
    if (_searchState[m].timer) {
      clearTimeout(_searchState[m].timer);
      _searchState[m].timer = null;
    }
    _searchState[m].seq += 1;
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

  const requestSeq = ++_searchState[mode].seq;

  let sourceList = products;
  if (window.API && window.API.isLive()) {
    const liveRes = await window.API.searchLiveProducts(trimmed, selectedCampusId);
    if (liveRes.ok && Array.isArray(liveRes.data)) {
      sourceList = liveRes.data;
    }
  } else {
    sourceList = products.filter((p) => (p.campus || "lpu") === selectedCampusId);
  }

  // Ensure the dropdown was not dismissed or superseded while awaiting async search
  if (requestSeq !== _searchState[mode].seq || _normalizeSearchText(input.value) !== trimmed) return;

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
   NAVIGATION & HASH ROUTE PERSISTENCE
───────────────────────────────────── */
const APP_PAGES = new Set(["home", "explore", "product", "sell", "wishlist", "inbox", "profile"]);

function _parseAppRouteFromHash() {
  const raw = (window.location.hash || "").replace(/^#\/?/, "").trim();
  // Ignore Supabase OAuth / recovery callback fragments containing '=' (e.g. access_token=...)
  if (!raw || raw.includes("=")) return { page: "home", productId: null };

  if (raw.startsWith("product/")) {
    const id = decodeURIComponent(raw.slice("product/".length).split("?")[0] || "").trim();
    if (id) return { page: "product", productId: id };
  }

  const pageName = raw.split("/")[0].toLowerCase();
  if (APP_PAGES.has(pageName) && pageName !== "product") {
    return { page: pageName, productId: null };
  }
  return { page: "home", productId: null };
}

function _syncRouteHash(page, options = {}) {
  if (options.skipHistory) return;
  const targetHash = (page === "product" && currentProduct && currentProduct.id)
    ? `#product/${encodeURIComponent(currentProduct.id)}`
    : `#${page}`;
  if (window.location.hash === targetHash) return;
  try {
    if (options.replace) {
      window.history.replaceState({ page, productId: currentProduct ? currentProduct.id : null }, "", targetHash);
    } else {
      window.history.pushState({ page, productId: currentProduct ? currentProduct.id : null }, "", targetHash);
    }
  } catch {}
}

function navigate(page, options = {}) {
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

  _syncRouteHash(page, options);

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

  const featuredSection   = document.getElementById("featured-section");
  const featuredContainer = document.getElementById("featured-products");
  const featuredEmpty     = document.getElementById("featured-empty");
  const recentContainer   = document.getElementById("recent-products");
  const recentEmpty       = document.getElementById("recent-empty");

  const featured = campusProducts.filter((p) => p.featured).slice(0, 4);
  const recent   = [...campusProducts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);

  if (featuredSection) {
    featuredSection.classList.toggle("hidden", featured.length === 0);
  }
  if (featuredContainer) renderProducts(featuredContainer, featured);
  if (featuredEmpty)     featuredEmpty.classList.add("hidden");

  if (recentContainer) renderProducts(recentContainer, recent);
  if (recentEmpty)     recentEmpty.classList.toggle("hidden", recent.length > 0);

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
async function openProduct(productId, fallbackObj = null, options = {}) {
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
    if (options.fallbackHome) navigate("home", { replace: true });
    return;
  }

  currentProduct = product;
  if (!product.status || product.status === "ACTIVE") {
    recordRecentlyViewed(product);
  }
  navigate("product", options);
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
  imageWrap.className = "product-detail-gallery";

  const galleryUrls = (Array.isArray(product.imageUrls) && product.imageUrls.length > 0)
    ? product.imageUrls
    : [product.image || CATEGORY_FALLBACKS[product.category] || CATEGORY_FALLBACKS.Other];

  const img = document.createElement("img");
  img.id = "product-detail-main-img";
  img.className = "product-detail-image";
  img.src = galleryUrls[0];
  img.alt = product.title;
  img.onerror = function () { imgFallback(this, product.category); };
  imageWrap.appendChild(img);

  if (galleryUrls.length > 1) {
    const thumbsRow = document.createElement("div");
    thumbsRow.className = "product-detail-thumbs";
    galleryUrls.forEach((url, idx) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = `product-detail-thumb-btn ${idx === 0 ? "active" : ""}`;
      thumbBtn.setAttribute("aria-label", `View image ${idx + 1} of ${galleryUrls.length}`);
      thumbBtn.innerHTML = `<img src="${esc(url)}" alt="${esc(product.title)} thumbnail ${idx + 1}" onerror="imgFallback(this,'${esc(product.category)}')" />`;
      thumbBtn.onclick = () => {
        img.src = url;
        thumbsRow.querySelectorAll(".product-detail-thumb-btn").forEach((b, bIdx) => {
          b.classList.toggle("active", bIdx === idx);
        });
      };
      thumbsRow.appendChild(thumbBtn);
    });
    imageWrap.appendChild(thumbsRow);
  }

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
   SELL PAGE & MULTI-IMAGE UPLOAD
───────────────────────────────────── */
const MAX_SELL_IMAGES = 5;
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp"]);
let _sellImages = [];
let _replacingImageIndex = null;

function prepareSellPage() {
  populateCampusSelectors();
  const user     = window.AUTH && window.AUTH.getCurrentUser();
  const sellerEl = document.getElementById("f-seller");
  const campusEl = document.getElementById("f-campus");
  if (sellerEl) sellerEl.value = user ? user.name : "Sign in required to publish";
  if (campusEl && user && user.campus) campusEl.value = user.campus;
  _syncSellImageUIs();
}

function _isSupportedImageFile(file) {
  if (!file) return false;
  const mime = (file.type || "").toLowerCase() === "image/jpg" ? "image/jpeg" : (file.type || "").toLowerCase();
  const ext  = ((file.name || "").split(".").pop() || "").toLowerCase();
  if (mime) return ALLOWED_IMAGE_MIME.has(mime);
  return ALLOWED_IMAGE_EXT.has(ext);
}

function _canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob || null), mimeType, quality);
    } catch {
      resolve(null);
    }
  });
}

function _blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = dataUrl.indexOf(",");
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : "";
      if (!base64) {
        reject(new Error("Could not encode compressed image."));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Could not read compressed image data."));
    reader.readAsDataURL(blob);
  });
}

function _loadImageElement(srcUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image."));
    img.src = srcUrl;
  });
}

function _computeScaledDimensions(naturalW, naturalH, maxDim) {
  let width = naturalW;
  let height = naturalH;
  if (width > maxDim || height > maxDim) {
    const scale = Math.min(maxDim / width, maxDim / height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  return { width, height };
}

async function _compressImageToTarget(img, maxBinaryBytes, startMaxDim = 1280) {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) {
    throw new Error("Image appears to be corrupted.");
  }

  const dimSteps = [startMaxDim, 1024, 800, 640].filter(
    (d, idx, arr) => d <= startMaxDim && arr.indexOf(d) === idx
  );
  const qualitySteps = [0.84, 0.72, 0.60, 0.48, 0.36];

  let smallestBlob = null;
  let smallestDims = { width: naturalW, height: naturalH };

  for (const dimLimit of dimSteps) {
    const { width, height } = _computeScaledDimensions(naturalW, naturalH, dimLimit);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Browser image processor is unavailable.");

    // Paint solid white background for transparent PNG/WEBP uploads.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualitySteps) {
      // Try WebP first when supported (typically smaller for photos), then JPEG fallback.
      const webpBlob = await _canvasToBlob(canvas, "image/webp", q);
      const jpegBlob = await _canvasToBlob(canvas, "image/jpeg", q);

      const candidates = [webpBlob, jpegBlob].filter(
        (b) => b && (b.type === "image/webp" || b.type === "image/jpeg") && b.size > 0
      );
      candidates.sort((a, b) => a.size - b.size);
      const picked = candidates[0] || null;

      if (picked && (!smallestBlob || picked.size < smallestBlob.size)) {
        smallestBlob = picked;
        smallestDims = { width, height };
      }

      if (picked && picked.size < maxBinaryBytes) {
        const base64 = await _blobToBase64(picked);
        return {
          blob: picked,
          mimeType: picked.type,
          base64,
          binaryBytes: picked.size,
          width,
          height,
        };
      }
    }
  }

  if (smallestBlob && smallestBlob.size < maxBinaryBytes) {
    const base64 = await _blobToBase64(smallestBlob);
    return {
      blob: smallestBlob,
      mimeType: smallestBlob.type,
      base64,
      binaryBytes: smallestBlob.size,
      width: smallestDims.width,
      height: smallestDims.height,
    };
  }

  throw new Error("Could not compress photo below 1 MB even after resizing. Try another image.");
}

async function _prepareImageRecord(file) {
  if (!_isSupportedImageFile(file)) {
    throw new Error(`"${file.name}" is not a supported format. Use JPG, JPEG, PNG, or WEBP.`);
  }
  const maxUploadBytes = ((window.APP_CONFIG && window.APP_CONFIG.MAX_IMAGE_MB) || 5) * 1024 * 1024;
  if (file.size <= 0 || file.size > maxUploadBytes) {
    throw new Error(`"${file.name}" exceeds the ${(window.APP_CONFIG && window.APP_CONFIG.MAX_IMAGE_MB) || 5} MB limit.`);
  }

  const cfg = window.APP_CONFIG || {};
  const maxDim = cfg.AI_IMAGE_MAX_DIM || 1280;
  const maxSingleBytes = cfg.AI_SINGLE_IMAGE_MAX_BYTES || 1000000;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await _loadImageElement(objectUrl);
    const compressed = await _compressImageToTarget(img, maxSingleBytes, maxDim);
    return {
      id:            (crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      file,
      previewUrl:    objectUrl,
      aiMimeType:    compressed.mimeType,
      aiBase64:      compressed.base64,
      aiBinaryBytes: compressed.binaryBytes,
      aiWidth:       compressed.width,
      aiHeight:      compressed.height,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw (err instanceof Error ? err : new Error(`Could not process "${file.name}".`));
  }
}

function _formatAiByteSize(bytes) {
  const b = Math.max(0, Number(bytes || 0));
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function _measureSerializedJsonBytes(payload) {
  const json = JSON.stringify(payload);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(json).byteLength;
  }
  return new Blob([json]).size;
}

async function _fitSellImagesToPayloadBudget(requestBase) {
  if (!_sellImages.length) return;
  const cfg = window.APP_CONFIG || {};
  const targetBytes = cfg.AI_REQUEST_TARGET_BYTES || 4200000;
  const maxSingleBytes = cfg.AI_SINGLE_IMAGE_MAX_BYTES || 1000000;

  const currentPayload = {
    title:         requestBase.title,
    category:      requestBase.category,
    condition:     requestBase.condition,
    price:         requestBase.price,
    originalPrice: requestBase.originalPrice,
    age:           requestBase.age,
    details:       requestBase.details,
    images:        _sellImages.map((img) => ({ mimeType: img.aiMimeType, data: img.aiBase64 })),
  };

  if (_measureSerializedJsonBytes(currentPayload) <= targetBytes) return;

  const metaBytes = _measureSerializedJsonBytes({ ...currentPayload, images: [] });
  const availableBase64Bytes = Math.max(200000, targetBytes - metaBytes - (_sellImages.length * 64));
  const perImageBinaryBudget = Math.max(
    120000,
    Math.min(maxSingleBytes, Math.floor((availableBase64Bytes * 3) / (4 * _sellImages.length)) - 1024)
  );

  for (let i = 0; i < _sellImages.length; i++) {
    const rec = _sellImages[i];
    if ((rec.aiBinaryBytes || 0) <= perImageBinaryBudget) continue;
    const img = await _loadImageElement(rec.previewUrl);
    const recompressed = await _compressImageToTarget(img, perImageBinaryBudget, cfg.AI_IMAGE_MAX_DIM || 1280);
    rec.aiMimeType = recompressed.mimeType;
    rec.aiBase64 = recompressed.base64;
    rec.aiBinaryBytes = recompressed.binaryBytes;
    rec.aiWidth = recompressed.width;
    rec.aiHeight = recompressed.height;
  }
}

function _updateAiImageSummaryText() {
  if (_sellImages.length === 0) {
    _setImageProgressText("");
    return;
  }
  const totalBinary = _sellImages.reduce((sum, item) => sum + (item.aiBinaryBytes || 0), 0);
  const estJson = Math.round(totalBinary * 1.34);
  _setImageProgressText(
    `${_sellImages.length} / ${MAX_SELL_IMAGES} photo(s) compressed · ${_formatAiByteSize(totalBinary)} binary (~${_formatAiByteSize(estJson)} AI payload)`
  );
}

function _setImageProgressText(message) {
  const el = document.getElementById("ai-image-progress");
  if (!el) return;
  el.textContent = message || "";
  el.classList.toggle("hidden", !message);
}

function _renderThumbGrid(gridId, placeholderId, compact) {
  const grid = document.getElementById(gridId);
  const placeholder = document.getElementById(placeholderId);
  if (!grid || !placeholder) return;

  const hasImages = _sellImages.length > 0;
  placeholder.classList.toggle("hidden", hasImages);
  grid.classList.toggle("hidden", !hasImages);

  if (!hasImages) {
    grid.innerHTML = "";
    return;
  }

  grid.innerHTML = "";
  _sellImages.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "preview-thumb-card";
    card.innerHTML = `
      <img src="${esc(item.previewUrl)}" alt="Listing photo ${idx + 1}" />
      ${idx === 0 ? `<span class="preview-thumb-badge">Cover</span>` : `<span class="preview-thumb-badge">${idx + 1}</span>`}
      <div class="preview-thumb-controls">
        <button type="button" class="preview-thumb-btn" title="Replace photo" aria-label="Replace photo ${idx + 1}" onclick="event.stopPropagation(); startReplaceSellImage(${idx})">
          <i data-lucide="refresh-cw"></i>
        </button>
        <button type="button" class="preview-thumb-btn remove" title="Remove photo" aria-label="Remove photo ${idx + 1}" onclick="event.stopPropagation(); removeSellImageAt(${idx})">
          <i data-lucide="x"></i>
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function _syncSellImageUIs() {
  const count = _sellImages.length;
  const sellCountEl = document.getElementById("sell-images-count");
  const aiCountEl   = document.getElementById("ai-images-count");
  const actionsEl   = document.getElementById("sell-image-actions");
  const addMoreBtn  = document.getElementById("sell-add-more-btn");
  const aiClearBtn  = document.getElementById("ai-clear-images-btn");

  if (sellCountEl) sellCountEl.textContent = `(${count} / ${MAX_SELL_IMAGES})`;
  if (aiCountEl)   aiCountEl.textContent = `${count} / ${MAX_SELL_IMAGES}`;
  if (actionsEl)   actionsEl.classList.toggle("hidden", count === 0);
  if (addMoreBtn)  addMoreBtn.disabled = count >= MAX_SELL_IMAGES;
  if (aiClearBtn)  aiClearBtn.classList.toggle("hidden", count === 0);

  _renderThumbGrid("sell-image-grid", "upload-placeholder", false);
  _renderThumbGrid("ai-image-grid", "ai-upload-placeholder", true);
  safeCreateIcons();
}

function openSellImagePicker() {
  if (_sellImages.length >= MAX_SELL_IMAGES) {
    showToast(`Maximum ${MAX_SELL_IMAGES} images allowed per listing.`, "info");
    return;
  }
  const input = document.getElementById("f-image");
  if (input) input.click();
}

function startReplaceSellImage(index) {
  if (index < 0 || index >= _sellImages.length) return;
  _replacingImageIndex = index;
  const input = document.getElementById("f-image-replace");
  if (input) {
    input.value = "";
    input.click();
  }
}

function removeSellImageAt(index) {
  if (index < 0 || index >= _sellImages.length) return;
  const [removed] = _sellImages.splice(index, 1);
  if (removed && removed.previewUrl) {
    try { URL.revokeObjectURL(removed.previewUrl); } catch {}
  }
  _updateAiImageSummaryText();
  _syncSellImageUIs();
}

async function addListingImageFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const remaining = MAX_SELL_IMAGES - _sellImages.length;
  if (remaining <= 0) {
    showToast(`You already have ${MAX_SELL_IMAGES} images selected. Remove or replace one first.`, "error");
    return;
  }

  let selectedFiles = files;
  if (files.length > remaining) {
    showToast(`Only ${remaining} more image slot${remaining === 1 ? "" : "s"} available (max ${MAX_SELL_IMAGES}). Extra files were skipped.`, "info");
    selectedFiles = files.slice(0, remaining);
  }

  _setImageProgressText(`Compressing ${selectedFiles.length} image(s) to <= 1280px & < 1 MB…`);
  for (const file of selectedFiles) {
    try {
      const record = await _prepareImageRecord(file);
      _sellImages.push(record);
    } catch (err) {
      showToast(err.message || "Could not add image.", "error");
    }
  }

  _updateAiImageSummaryText();
  _syncSellImageUIs();
}

async function handleListingImagesSelected(event) {
  const files = event.target && event.target.files;
  await addListingImageFiles(files);
  if (event.target) event.target.value = "";
}

async function handleReplaceImageSelected(event) {
  const file = event.target && event.target.files && event.target.files[0];
  const idx = _replacingImageIndex;
  _replacingImageIndex = null;
  if (event.target) event.target.value = "";
  if (!file || idx === null || idx < 0 || idx >= _sellImages.length) return;

  _setImageProgressText("Replacing & compressing photo…");
  try {
    const record = await _prepareImageRecord(file);
    const old = _sellImages[idx];
    _sellImages[idx] = record;
    if (old && old.previewUrl) {
      try { URL.revokeObjectURL(old.previewUrl); } catch {}
    }
  } catch (err) {
    showToast(err.message || "Could not replace image.", "error");
  }

  _updateAiImageSummaryText();
  _syncSellImageUIs();
}

function previewImage(event) {
  return handleListingImagesSelected(event);
}

function clearImage() {
  _sellImages.forEach((item) => {
    if (item && item.previewUrl) {
      try { URL.revokeObjectURL(item.previewUrl); } catch {}
    }
  });
  _sellImages = [];
  _replacingImageIndex = null;
  const input = document.getElementById("f-image");
  const rep   = document.getElementById("f-image-replace");
  if (input) input.value = "";
  if (rep)   rep.value = "";
  _setImageProgressText("");
  _syncSellImageUIs();
}

const SELL_FORM_FIELD_IDS = [
  "f-title",
  "f-category",
  "f-condition",
  "f-price",
  "f-original-price",
  "f-description",
  "f-campus",
  "f-pickup",
];

function _setSellFieldError(fieldId, message) {
  const inputEl = document.getElementById(fieldId);
  const errEl   = document.getElementById("err-" + fieldId);
  if (errEl) {
    errEl.textContent = message || "";
    errEl.classList.toggle("hidden", !message);
  }
  if (inputEl) {
    inputEl.classList.toggle("input-invalid", Boolean(message));
    if (message) inputEl.setAttribute("aria-invalid", "true");
    else inputEl.removeAttribute("aria-invalid");
  }
}

function _clearSellFormErrors() {
  SELL_FORM_FIELD_IDS.forEach((id) => _setSellFieldError(id, ""));
}

function _bindSellValidationListeners() {
  SELL_FORM_FIELD_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const evtName = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evtName, () => {
      _setSellFieldError(id, "");
      if (id === "f-price") _setSellFieldError("f-original-price", "");
    });
  });
}

function _validateSellForm() {
  _clearSellFormErrors();

  const titleEl   = document.getElementById("f-title");
  const catEl     = document.getElementById("f-category");
  const condEl    = document.getElementById("f-condition");
  const priceEl   = document.getElementById("f-price");
  const origEl    = document.getElementById("f-original-price");
  const descEl    = document.getElementById("f-description");
  const campusEl  = document.getElementById("f-campus");
  const pickupEl  = document.getElementById("f-pickup");

  const title        = (titleEl?.value || "").trim();
  const category     = catEl?.value || "";
  const condition    = condEl?.value || "";
  const rawPrice     = (priceEl?.value || "").trim();
  const price        = rawPrice ? Number(rawPrice) : NaN;
  const rawOriginal  = (origEl?.value || "").trim();
  const originalNum  = rawOriginal ? Number(rawOriginal) : null;
  const description  = (descEl?.value || "").trim();
  const campus       = campusEl?.value || "";
  const pickup       = pickupEl?.value || "";

  let firstInvalid = null;
  const flag = (el, id, msg) => {
    _setSellFieldError(id, msg);
    if (!firstInvalid && el) firstInvalid = el;
  };

  if (!title || title.length > 80) {
    flag(titleEl, "f-title", "Enter a product title (1–80 characters).");
  }
  if (!category || !CATEGORIES.some((c) => c.name === category)) {
    flag(catEl, "f-category", "Select a category.");
  }
  if (!condition || !["New", "Like New", "Good", "Used"].includes(condition)) {
    flag(condEl, "f-condition", "Select the item condition.");
  }
  if (!rawPrice || !Number.isFinite(price) || price <= 0 || price > 99999999.99) {
    flag(priceEl, "f-price", "Enter a valid selling price greater than ₹0.");
  }
  if (rawOriginal) {
    if (!Number.isFinite(originalNum) || originalNum <= 0 || originalNum > 99999999.99) {
      flag(origEl, "f-original-price", "Enter a valid original price greater than ₹0.");
    } else if (Number.isFinite(price) && price > 0 && originalNum <= price) {
      flag(origEl, "f-original-price", "Original price must be higher than selling price (or leave blank).");
    }
  }
  if (!description || description.length > 500) {
    flag(descEl, "f-description", "Enter a product description (1–500 characters).");
  }
  if (!campus) {
    flag(campusEl, "f-campus", "Choose your campus.");
  }
  if (!pickup || !PICKUP_LOCATIONS.includes(pickup)) {
    flag(pickupEl, "f-pickup", "Select a campus pickup location.");
  }

  if (firstInvalid) {
    if (typeof firstInvalid.scrollIntoView === "function") {
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    try { firstInvalid.focus({ preventScroll: true }); } catch {}
    return { valid: false };
  }

  return {
    valid: true,
    values: {
      title,
      category,
      condition,
      price,
      originalPrice: originalNum,
      description,
      campus,
      pickupLocation: pickup,
    },
  };
}

async function submitListing(event) {
  event.preventDefault();

  const check = _validateSellForm();
  if (!check.valid) {
    showToast("Please fix the highlighted required fields before publishing.", "error");
    return;
  }

  if (!window.API || !window.API.isLive()) {
    showToast("Publishing requires a live Supabase connection. Configure js/config.js first.", "error");
    return;
  }

  if (!window.AUTH || !window.AUTH.isAuthenticated()) {
    showToast("Please sign in to publish a listing.", "info");
    if (window.UI) window.UI.openAuthModal("signin");
    return;
  }

  const user = window.AUTH.getCurrentUser();
  const {
    title,
    category,
    condition,
    price,
    originalPrice,
    description,
    campus,
    pickupLocation,
  } = check.values;

  const submitBtn = document.querySelector("#sell-form button[type='submit']");
  if (submitBtn) {
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.textContent = "Publishing…";
  }

  const uploadedPaths = [];
  try {
    if (_sellImages.length > 0) {
      for (let i = 0; i < _sellImages.length; i++) {
        if (submitBtn) {
          submitBtn.textContent = `Uploading image ${i + 1} of ${_sellImages.length}…`;
        }
        const uploadRes = await window.API.uploadListingImage(_sellImages[i].file);
        if (!uploadRes.ok) throw new Error(uploadRes.error || `Failed to upload image #${i + 1}.`);
        uploadedPaths.push(uploadRes.data.path);
      }
    }

    if (submitBtn) submitBtn.textContent = "Saving listing…";

    const res = await window.API.createProduct({
      title,
      category,
      condition,
      price,
      originalPrice: originalPrice || null,
      description,
      campus: campus || user.campus || "lpu",
      pickupLocation,
      imagePaths: uploadedPaths,
    });
    if (!res.ok) throw new Error(res.error || "Could not publish listing.");

    showToast("Listing published!", "success");
    document.getElementById("sell-form").reset();
    _clearSellFormErrors();
    clearImage();
    _updateCharCounter("f-description", "desc-char", 500);

    await Promise.all([loadProducts(), loadMyListings()]);
    navigate("explore");
  } catch (err) {
    // Clean up orphaned storage objects if database insert failed after upload.
    if (uploadedPaths.length > 0 && window.API && typeof window.API.deleteStorageImages === "function") {
      try { await window.API.deleteStorageImages(uploadedPaths); } catch {}
    }
    showToast(err.message || "Failed to publish listing.", "error");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i data-lucide="upload"></i> Publish Listing`;
      safeCreateIcons();
    }
  }
}

/* ─── Gemini Vision Smart Listing Creator (with Rule-Based Fallback) ─── */
let _aiRequestInFlight = false;
let _aiHasGeneratedOnce = false;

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

function _setAiStatus(kind, message, showRetry = false) {
  const banner   = document.getElementById("ai-status-banner");
  const retryBtn = document.getElementById("ai-retry-btn");
  if (retryBtn) retryBtn.classList.toggle("hidden", !showRetry);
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

function _parseTagsText(rawTags) {
  return String(rawTags || "")
    .split(/[,#\n]+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2)
    .filter((t, idx, arr) => arr.indexOf(t) === idx)
    .slice(0, 6);
}

function _buildRuleBasedListingSuggestion({ title, category, condition, price, originalPrice, age, details, imageCount }) {
  const safeTitle = title || (imageCount > 0 ? "Marketplace Item" : "Campus Item");
  const safeCategory = category || "Other";
  const safeCondition = condition || "Good";

  let minPrice = null;
  let maxPrice = null;
  let reasoning;

  if (originalPrice && originalPrice > 0) {
    const bands = {
      New:        [0.82, 0.92],
      "Like New": [0.65, 0.75],
      Good:       [0.45, 0.58],
      Used:       [0.30, 0.42],
    };
    const [lo, hi] = bands[safeCondition] || [0.45, 0.58];
    minPrice = Math.max(10, Math.round((originalPrice * lo) / 10) * 10);
    maxPrice = Math.max(minPrice, Math.round((originalPrice * hi) / 10) * 10);
    reasoning = `Estimated from ₹${originalPrice.toLocaleString("en-IN")} original price for "${safeCondition}" condition.`;
  } else if (price && price > 0) {
    minPrice = Math.max(10, Math.round((price * 0.9) / 10) * 10);
    maxPrice = Math.max(minPrice, Math.round((price * 1.05) / 10) * 10);
    reasoning = `Range centered around your ₹${price.toLocaleString("en-IN")} target price.`;
  } else if (title && category) {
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
    const base = (categoryDefaults[safeCategory] || 300) * (multipliers[safeCondition] || 0.75);
    minPrice = Math.max(50, Math.round((base * 0.8) / 10) * 10);
    maxPrice = Math.max(minPrice + 50, Math.round((base * 1.2) / 10) * 10);
    reasoning = `Rough baseline estimate for ${safeCategory} (${safeCondition}); without Gemini Vision or an original price this range is approximate.`;
  } else {
    reasoning = "Without live Gemini Vision analysis or an original price, a reliable estimate could not be generated from photos alone.";
  }

  const condTexts = {
    New:        "Brand new, unused condition.",
    "Like New": "Very good condition with minimal signs of use.",
    Good:       "Well-maintained with normal campus use.",
    Used:       "Used condition with visible wear; inspect in person before buying.",
  };

  const parts = [`${safeTitle} (${safeCategory}) in ${safeCondition.toLowerCase()} condition.`];
  if (condTexts[safeCondition]) parts.push(condTexts[safeCondition]);
  if (age) parts.push(`Age / usage: ${age}.`);
  if (details) parts.push(details);
  if (originalPrice && originalPrice > 0) {
    parts.push(`Original purchase price noted by seller: ₹${originalPrice.toLocaleString("en-IN")}.`);
  }
  parts.push("Available for campus pickup.");

  const words = `${safeTitle} ${safeCategory}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !["with", "from", "this", "item"].includes(w));
  const tags = Array.from(new Set(words)).slice(0, 5);

  const warnings = [];
  if (imageCount > 0) {
    warnings.push("Offline/rule-based fallback cannot read uploaded photos — review product name, brand, model, and condition carefully.");
  }
  if (minPrice === null) {
    warnings.push("No pricing estimate available in fallback mode — enter your asking price manually.");
  }

  return {
    title:                 safeTitle.slice(0, 80),
    category:              safeCategory,
    brand:                 null,
    model:                 null,
    description:           parts.join(" ").slice(0, 440),
    condition:             safeCondition,
    originalPriceEstimate: originalPrice || null,
    suggestedPriceMin:     minPrice,
    suggestedPriceMax:     maxPrice,
    tags,
    visibleFeatures:       [],
    visibleIssues:         [],
    confidence:            "low",
    warnings,
    reasoning,
    sellerTips: [
      "Add clear photos from front, back, and close-up label angles.",
      "Double-check brand, model, and defects before publishing.",
      "Meet at a busy daytime campus spot for handover.",
    ],
    disclaimer: "Rule-based fallback estimate — photos were not analyzed by Gemini Vision. Review and edit before publishing.",
    source:     "fallback",
  };
}

function _renderObservationList(wrapId, listId, items) {
  const wrap = document.getElementById(wrapId);
  const list = document.getElementById(listId);
  if (!wrap || !list) return;
  if (!Array.isArray(items) || items.length === 0) {
    wrap.classList.add("hidden");
    list.innerHTML = "";
    return;
  }
  wrap.classList.remove("hidden");
  list.innerHTML = items.map((entry) => `<li>${esc(entry)}</li>`).join("");
}

function _renderAiSuggestionResult(suggestion, inputs) {
  const hasRange =
    suggestion.suggestedPriceMin !== null &&
    suggestion.suggestedPriceMax !== null &&
    Number.isFinite(Number(suggestion.suggestedPriceMin));
  const minPrice = hasRange ? Math.round(Number(suggestion.suggestedPriceMin)) : null;
  const maxPrice = hasRange ? Math.max(minPrice, Math.round(Number(suggestion.suggestedPriceMax))) : null;
  const recommendedPrice = inputs.price && inputs.price > 0
    ? inputs.price
    : (hasRange ? Math.round(((minPrice + maxPrice) / 2) / 10) * 10 || minPrice : null);

  const origEst = suggestion.originalPriceEstimate !== null && Number.isFinite(Number(suggestion.originalPriceEstimate))
    ? Math.round(Number(suggestion.originalPriceEstimate))
    : (inputs.originalPrice || null);

  const confidence = ["high", "medium", "low"].includes(suggestion.confidence) ? suggestion.confidence : "low";
  const confEl = document.getElementById("ai-confidence-badge");
  if (confEl) {
    const labelMap = { high: "Confidence: High", medium: "Confidence: Medium", low: "Confidence: Low" };
    confEl.className = `ai-confidence-pill conf-${confidence}`;
    confEl.textContent = labelMap[confidence];
  }

  const warnBox  = document.getElementById("ai-warnings-box");
  const warnList = document.getElementById("ai-warnings-list");
  if (warnBox && warnList) {
    const warnings = Array.isArray(suggestion.warnings) ? suggestion.warnings.filter(Boolean) : [];
    warnBox.classList.toggle("hidden", warnings.length === 0);
    warnList.innerHTML = warnings.map((w) => `<li>${esc(w)}</li>`).join("");
  }

  const obsBox   = document.getElementById("ai-observations-box");
  const brandEl  = document.getElementById("ai-obs-brand");
  const modelEl  = document.getElementById("ai-obs-model");
  if (brandEl) brandEl.textContent = suggestion.brand || "Not clearly identifiable";
  if (modelEl) modelEl.textContent = suggestion.model || "Not clearly identifiable";
  _renderObservationList("ai-obs-features-wrap", "ai-obs-features-list", suggestion.visibleFeatures);
  _renderObservationList("ai-obs-issues-wrap", "ai-obs-issues-list", suggestion.visibleIssues);
  if (obsBox) {
    const showObs = Boolean(
      suggestion.brand ||
      suggestion.model ||
      (Array.isArray(suggestion.visibleFeatures) && suggestion.visibleFeatures.length > 0) ||
      (Array.isArray(suggestion.visibleIssues) && suggestion.visibleIssues.length > 0)
    );
    obsBox.classList.toggle("hidden", !showObs);
  }

  const priceEl        = document.getElementById("ai-suggested-price");
  const discountEl     = document.getElementById("ai-discount-pct");
  const origEstTextEl  = document.getElementById("ai-original-est-text");
  const reasoningEl    = document.getElementById("ai-reasoning-text");
  const priceInputEl   = document.getElementById("ai-suggested-price-input");
  const origInputEl    = document.getElementById("ai-original-estimate-input");
  const resTitleEl     = document.getElementById("ai-result-title");
  const resCatEl       = document.getElementById("ai-result-category");
  const resCondEl      = document.getElementById("ai-result-condition");
  const descEl         = document.getElementById("ai-description-text");
  const tagsInputEl    = document.getElementById("ai-tags-input");
  const estimateNoteEl = document.getElementById("ai-estimate-note");
  const tipsListEl     = document.getElementById("ai-tips-list");
  const tipsHeadingEl  = document.getElementById("ai-tips-heading");
  const resultEl       = document.getElementById("ai-result");

  if (priceEl) {
    if (!hasRange) {
      priceEl.textContent = "Set manually";
    } else {
      priceEl.textContent = minPrice === maxPrice
        ? `₹${minPrice.toLocaleString("en-IN")}`
        : `₹${minPrice.toLocaleString("en-IN")} – ₹${maxPrice.toLocaleString("en-IN")}`;
    }
  }

  if (discountEl) {
    if (origEst && recommendedPrice && origEst > recommendedPrice) {
      const pct = Math.round(((origEst - recommendedPrice) / origEst) * 100);
      discountEl.textContent = `${pct}% below est. retail ₹${origEst.toLocaleString("en-IN")}`;
    } else {
      discountEl.textContent = suggestion.source === "gemini"
        ? (hasRange ? "AI-estimated student resale range" : "Pricing uncertain from inputs")
        : "Rule-based fallback estimate";
    }
  }

  if (origEstTextEl) {
    origEstTextEl.textContent = origEst
      ? `Original price est.: ₹${origEst.toLocaleString("en-IN")} (unverified estimate)`
      : "Original price: Not reliably identifiable";
  }

  if (reasoningEl) {
    reasoningEl.textContent = suggestion.reasoning || "";
    reasoningEl.classList.toggle("hidden", !suggestion.reasoning);
  }

  if (priceInputEl) priceInputEl.value = recommendedPrice ? String(recommendedPrice) : "";
  if (origInputEl)  origInputEl.value  = origEst ? String(origEst) : "";
  if (resTitleEl)   resTitleEl.value   = (suggestion.title || inputs.title || "").slice(0, 80);
  if (resCatEl && suggestion.category)  resCatEl.value  = suggestion.category;
  if (resCondEl && suggestion.condition) resCondEl.value = suggestion.condition;

  if (descEl) {
    descEl.value = (suggestion.description || "").slice(0, 500);
    _updateCharCounter("ai-description-text", "ai-desc-char", 500);
  }

  if (tagsInputEl) {
    const tagList = Array.isArray(suggestion.tags) ? suggestion.tags : [];
    tagsInputEl.value = tagList.join(", ");
  }

  if (estimateNoteEl && suggestion.disclaimer) {
    const span = estimateNoteEl.querySelector("span");
    if (span) span.textContent = suggestion.disclaimer;
  }

  const tips = suggestion.sellerTips || suggestion.tips || [];
  if (tipsListEl && Array.isArray(tips) && tips.length > 0) {
    tipsListEl.innerHTML = tips.map((tip) => `<li>${esc(tip)}</li>`).join("");
    if (tipsHeadingEl) {
      tipsHeadingEl.textContent = suggestion.source === "gemini" ? "AI Selling Tips" : "Selling Tips";
    }
  }

  if (resultEl) resultEl.classList.remove("hidden");
  safeCreateIcons();

  window._aiSuggestion = {
    minPrice,
    maxPrice,
    recommendedPrice,
    originalPriceEstimate: origEst,
    source: suggestion.source || "fallback",
  };
}

async function runAiAssistant() {
  if (_aiRequestInFlight) return;

  const title       = (document.getElementById("ai-product")?.value || "").trim();
  const category    = document.getElementById("ai-category")?.value || "";
  const condition   = document.getElementById("ai-condition")?.value || "";
  const age         = (document.getElementById("ai-age")?.value || "").trim();
  const rawPrice    = (document.getElementById("ai-price")?.value || "").trim();
  const rawOriginal = (document.getElementById("ai-original")?.value || "").trim();
  const details     = (document.getElementById("ai-details")?.value || "").trim();

  if (_sellImages.length === 0 && (title.length < 2 || !category || !condition)) {
    const msg = "Upload at least 1 product photo, or enter title (min 2 chars), category, and condition.";
    _setAiStatus("error", msg, false);
    showToast(msg, "info");
    return;
  }

  const price = rawPrice ? Number(rawPrice) : null;
  if (rawPrice && (!Number.isFinite(price) || price <= 0 || price > 10000000)) {
    const msg = "Target price must be between ₹1 and ₹1,00,00,000.";
    _setAiStatus("error", msg, false);
    showToast(msg, "error");
    return;
  }

  const originalPrice = rawOriginal ? Number(rawOriginal) : null;
  if (rawOriginal && (!Number.isFinite(originalPrice) || originalPrice <= 0 || originalPrice > 10000000)) {
    const msg = "Original price must be between ₹1 and ₹1,00,00,000.";
    _setAiStatus("error", msg, false);
    showToast(msg, "error");
    return;
  }

  const btn = document.getElementById("ai-generate-btn");
  _aiRequestInFlight = true;
  if (btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.innerHTML = `<i data-lucide="loader-2"></i> ${_sellImages.length > 0 ? `Analyzing ${_sellImages.length} photo(s)…` : "Analyzing…"}`;
    safeCreateIcons();
  }

  const inputs = {
    title:         title.slice(0, 80),
    category,
    condition,
    age:           age.slice(0, 60),
    price:         price ? Math.round(price) : null,
    originalPrice: originalPrice ? Math.round(originalPrice) : null,
    details:       details.slice(0, 400),
    imageCount:    _sellImages.length,
    images:        _sellImages.map((img) => ({ mimeType: img.aiMimeType, data: img.aiBase64 })),
  };

  try {
    if (_sellImages.length > 0) {
      await _fitSellImagesToPayloadBudget(inputs);
      inputs.images = _sellImages.map((img) => ({ mimeType: img.aiMimeType, data: img.aiBase64 }));
      _updateAiImageSummaryText();
    }

    const requestBodyForSize = {
      title:         inputs.title,
      category:      inputs.category,
      condition:     inputs.condition,
      price:         inputs.price,
      originalPrice: inputs.originalPrice,
      age:           inputs.age,
      details:       inputs.details,
      images:        inputs.images,
    };
    const serializedBytes = _measureSerializedJsonBytes(requestBodyForSize);
    const maxRequestBytes = (window.APP_CONFIG && window.APP_CONFIG.AI_REQUEST_MAX_BYTES) || 5500000;

    if (serializedBytes > maxRequestBytes) {
      const msg = `Selected photos plus details total ${_formatAiByteSize(serializedBytes)}, exceeding the ${_formatAiByteSize(maxRequestBytes)} AI limit. Remove a photo or upload smaller images.`;
      _setAiStatus("error", msg, false);
      showToast(msg, "error");
      return;
    }

    _setAiStatus(
      "loading",
      _sellImages.length > 0
        ? `Sending ${_sellImages.length} compressed photo(s) (${_formatAiByteSize(serializedBytes)}) to Gemini Vision…`
        : "Generating listing draft with Gemini AI…",
      false,
    );

    let suggestion = null;
    let fallbackReason = "";

    if (window.API && typeof window.API.generateListingAi === "function") {
      const res = await window.API.generateListingAi(inputs);
      if (res.ok && res.data) {
        suggestion = res.data;
        _aiHasGeneratedOnce = true;
        _setAiStatus(
          "success",
          `Analyzed ${_sellImages.length > 0 ? `${_sellImages.length} photo(s)` : "details"} with Gemini AI — review and edit every field before applying.`,
          false,
        );
      } else if (res.fallback) {
        if (res.code === "AUTH_REQUIRED") {
          fallbackReason = "Sign in to use Gemini Vision — showing rule-based fallback instead.";
        } else if (res.code === "RATE_LIMITED" || res.code === "GEMINI_QUOTA_EXCEEDED") {
          fallbackReason = "Gemini quota/rate limit reached — showing rule-based fallback instead.";
        } else {
          fallbackReason = res.error
            ? `${res.error} Showing rule-based fallback instead.`
            : "Gemini AI is unavailable right now — showing rule-based fallback instead.";
        }
      } else {
        _setAiStatus("error", res.error || "Please check your inputs or images and retry.", true);
        showToast(res.error || "Invalid input.", "error");
        return;
      }
    } else {
      fallbackReason = "Gemini AI client unavailable — showing rule-based fallback.";
    }

    if (!suggestion) {
      suggestion = _buildRuleBasedListingSuggestion(inputs);
      _setAiStatus("warning", fallbackReason, true);
    }

    _renderAiSuggestionResult(suggestion, inputs);
  } catch {
    const fallbackSuggestion = _buildRuleBasedListingSuggestion(inputs);
    _setAiStatus("warning", "Unexpected error contacting Gemini AI — showing rule-based fallback.", true);
    _renderAiSuggestionResult(fallbackSuggestion, inputs);
  } finally {
    _aiRequestInFlight = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      btn.innerHTML = `<i data-lucide="sparkles"></i> ${_aiHasGeneratedOnce ? "Regenerate Analysis" : "Analyze with AI"}`;
      safeCreateIcons();
    }
  }
}

function useAiSuggestion() {
  if (!window._aiSuggestion) return;

  const titleVal    = (document.getElementById("ai-result-title")?.value || "").trim() ||
                      (document.getElementById("ai-product")?.value || "").trim();
  const categoryVal = document.getElementById("ai-result-category")?.value ||
                      document.getElementById("ai-category")?.value || "";
  const condVal     = document.getElementById("ai-result-condition")?.value ||
                      document.getElementById("ai-condition")?.value || "";
  const editedPrice = (document.getElementById("ai-suggested-price-input")?.value || "").trim();
  const editedOrig  = (document.getElementById("ai-original-estimate-input")?.value || "").trim();
  const editedDesc  = (document.getElementById("ai-description-text")?.value || "").trim();
  const tagsRaw     = (document.getElementById("ai-tags-input")?.value || "").trim();
  const appendTags  = Boolean(document.getElementById("ai-append-tags")?.checked);

  document.getElementById("f-title").value       = titleVal ? titleVal.slice(0, 80) : "";
  document.getElementById("f-category").value    = categoryVal || "";
  document.getElementById("f-condition").value   = condVal || "";

  // Never invent a fallback price when none was determined or entered.
  const priceNum = editedPrice ? Number(editedPrice) : NaN;
  document.getElementById("f-price").value = (Number.isFinite(priceNum) && priceNum > 0)
    ? String(Math.round(priceNum))
    : "";

  const origNum = editedOrig ? Number(editedOrig) : NaN;
  const origEl = document.getElementById("f-original-price");
  if (origEl) {
    origEl.value = (editedOrig && Number.isFinite(origNum) && origNum > 0)
      ? String(Math.round(origNum))
      : "";
  }

  let finalDesc = editedDesc;
  const parsedTags = _parseTagsText(tagsRaw);
  if (appendTags && parsedTags.length > 0) {
    const tagLine = `Tags: ${parsedTags.join(", ")}`;
    if (!finalDesc.toLowerCase().includes("tags:")) {
      const sep = finalDesc ? "\n" : "";
      if (finalDesc.length + sep.length + tagLine.length <= 500) {
        finalDesc = `${finalDesc}${sep}${tagLine}`;
      } else {
        const budget = Math.max(0, 500 - sep.length - tagLine.length);
        finalDesc = budget >= 40
          ? `${finalDesc.slice(0, budget).trim()}${sep}${tagLine}`
          : finalDesc.slice(0, 500);
      }
    }
  }

  document.getElementById("f-description").value = finalDesc ? finalDesc.slice(0, 500) : "";
  _updateCharCounter("f-description", "desc-char", 500);

  _clearSellFormErrors();

  const formEl = document.getElementById("sell-form");
  if (formEl && typeof formEl.scrollIntoView === "function") {
    formEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  showToast("AI draft applied — review all required (*) fields before publishing.", "success");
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

  resetChatAiForConversation(conv, isReadOnly);

  await window.API.markConversationRead(convId);
  conv.unreadCount = 0;
  updateInboxBadge();
  renderConversationList();

  await renderChatMessages(convId);
  refreshChatSafetyBanner();
  safeCreateIcons();
}

async function renderChatMessages(convId) {
  const box  = document.getElementById("chat-messages");
  const user = window.AUTH && window.AUTH.getCurrentUser();
  if (!box || !user) return;

  const res = await window.API.getMessages(convId);
  if (!res.ok) {
    activeChatMessages = [];
    box.innerHTML = `<div class="empty-inline">${esc(res.error || "Could not load messages.")}</div>`;
    return;
  }

  const msgs = res.data || [];
  activeChatMessages = msgs;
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
    refreshChatSafetyBanner();
    await renderChatMessages(activeConvId);
    refreshChatSafetyBanner();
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
  await Promise.allSettled([loadProducts(), loadWishlist(), loadMyListings(), loadConversations()]);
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

function _bindImageDropzone(el) {
  if (!el) return;
  el.addEventListener("keydown", (e) => {
    if (e.target !== el && e.target.closest("button")) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openSellImagePicker();
    }
  });
  ["dragenter", "dragover"].forEach((evt) => {
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add("drag-over");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove("drag-over");
    });
  });
  el.addEventListener("drop", (e) => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) addListingImageFiles(files);
  });
}

function _bindUiControlsOnce() {
  if (window._ckUiBound) return;
  window._ckUiBound = true;

  _bindSearchControl("desktop");
  _bindSearchControl("mobile");

  // Close autocomplete dropdown when clicking outside search boxes
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#nav-search-wrap"))    closeSearchSuggestions("desktop");
    if (!e.target.closest("#mobile-search-wrap")) closeSearchSuggestions("mobile");
  });

  _bindCharCounter("f-description", "desc-char", 500);
  _bindCharCounter("ai-details", "ai-details-char", 400);
  _bindCharCounter("ai-description-text", "ai-desc-char", 500);

  _bindImageDropzone(document.getElementById("upload-area"));
  _bindImageDropzone(document.getElementById("ai-upload-area"));
  _bindSellValidationListeners();
}

async function _applyCurrentHashRoute(options = {}) {
  const route = _parseAppRouteFromHash();
  if (route.page === "product" && route.productId) {
    await openProduct(route.productId, null, { ...options, fallbackHome: true });
    return;
  }
  navigate(route.page, options);
}

window.addEventListener("popstate", () => {
  _applyCurrentHashRoute({ skipHistory: true });
});

async function initializeApp() {
  _bindUiControlsOnce();

  const savedTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(savedTheme);

  const savedCampus = lsGet("campuskart_selected_campus", null);
  selectedCampusId = savedCampus || window.CK_CAMPUS.defaultId();
  activeFilters.campus = selectedCampusId;

  // Show subtle skeletons while live listings fetch
  if (window.UI && window.API && window.API.isLive()) {
    window.UI.showProductSkeletons("recent-products", 4);
    window.UI.showProductSkeletons("explore-products", 4);
  }

  let restoredUser = null;
  if (window.AUTH) {
    restoredUser = await window.AUTH.restoreSession();
    if (window.UI) window.UI.updateNavbarAuthState(restoredUser);

    if (restoredUser && restoredUser.campus) {
      selectedCampusId = restoredUser.campus;
      activeFilters.campus = restoredUser.campus;
    }

    const initialAuthNotice = window.AUTH.consumeAuthNotice && window.AUTH.consumeAuthNotice();
    if (initialAuthNotice && initialAuthNotice.message) {
      if (window.UI) {
        window.UI.openAuthModal("signin");
        window.UI.setAuthError("signin", initialAuthNotice.message);
      } else {
        showToast(initialAuthNotice.message, initialAuthNotice.type || "info", 5500);
      }
    }

    window.AUTH.onAuthChange(async (user) => {
      if (window.UI) window.UI.updateNavbarAuthState(user);
      if (user && user.campus) {
        selectedCampusId = user.campus;
        activeFilters.campus = user.campus;
      }
      const authNotice = window.AUTH.consumeAuthNotice && window.AUTH.consumeAuthNotice();
      if (authNotice && authNotice.message) {
        showToast(authNotice.message, authNotice.type || "error", 5500);
      }
      await Promise.allSettled([loadProducts(), loadWishlist(), loadMyListings(), loadConversations()]);
      bindChatRealtime();
      populateCampusSelectors();
      if (currentPage === "home")     renderHome();
      if (currentPage === "explore")  renderExplore();
      if (currentPage === "sell")     prepareSellPage();
      if (currentPage === "wishlist") renderWishlist();
      if (currentPage === "profile")  renderProfile();
      if (currentPage === "inbox")    renderInbox();
      safeCreateIcons();
    });

    window.AUTH.onPasswordRecovery(() => {
      if (window.UI) window.UI.openAuthModal("recovery");
    });
  }

  await Promise.allSettled([loadProducts(), loadWishlist(), loadMyListings(), loadConversations()]);
  bindChatRealtime();
  populateCampusSelectors();

  const chatMsgInput = document.getElementById("chat-message-input");
  if (chatMsgInput && !chatMsgInput.dataset.safetyBound) {
    chatMsgInput.dataset.safetyBound = "1";
    chatMsgInput.addEventListener("input", () => refreshChatSafetyBanner());
  }

  await _applyCurrentHashRoute({ replace: true });
  updateWishlistBadge();
  updateInboxBadge();
  safeCreateIcons();
}

/* ─────────────────────────────────────
   PHASE 5: CAMPUSKART SHOPPING ASSISTANT
   Strictly searches ACTIVE CampusKart DB listings only.
───────────────────────────────────── */
const SHOPPING_STOP_WORDS = new Set([
  "a", "an", "the", "for", "and", "or", "in", "on", "to", "of", "with", "under",
  "below", "max", "maximum", "min", "minimum", "within", "less", "than", "above",
  "budget", "between", "rs", "inr", "rupees", "price", "need", "want", "find",
  "show", "me", "looking", "search", "good", "condition", "cheap", "cheapest",
  "best", "value", "which", "compare", "these", "two", "listing", "listings",
  "item", "items", "product", "products", "second", "hand", "used", "campuskart",
  "buy", "recommend", "recommended", "suggest", "options", "available",
]);

const SHOPPING_CONDITION_SCORES = {
  "New": 4,
  "Like New": 3,
  "Good": 2,
  "Used": 1,
};

const _shoppingUiState = {
  open: true,
  busy: false,
  seq: 0,
  itemMap: {},
};

function openShoppingAssistantView() {
  navigate("explore");
  toggleShoppingAssistant(true);
  setTimeout(() => {
    const sec = document.getElementById("shopping-ai-section");
    const inp = document.getElementById("shopping-query-input");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    if (inp) inp.focus();
  }, 60);
}

function toggleShoppingAssistant(forceState) {
  const body = document.getElementById("shopping-ai-body");
  const collapseBtn = document.getElementById("shopping-ai-collapse-btn");
  const toggleBtn = document.getElementById("shopping-ai-toggle-btn");
  if (!body) return;

  const nextOpen = typeof forceState === "boolean"
    ? forceState
    : body.classList.contains("hidden");

  _shoppingUiState.open = nextOpen;
  body.classList.toggle("hidden", !nextOpen);
  if (collapseBtn) {
    collapseBtn.textContent = nextOpen ? "Hide" : "Show";
    collapseBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
  }
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
  }
}

function useShoppingPrompt(promptText, budgetMin = null, budgetMax = null) {
  const queryEl = document.getElementById("shopping-query-input");
  const minEl = document.getElementById("shopping-budget-min");
  const maxEl = document.getElementById("shopping-budget-max");

  if (queryEl) queryEl.value = promptText || "";
  if (minEl) minEl.value = budgetMin !== null && budgetMin !== undefined ? String(budgetMin) : "";
  if (maxEl) maxEl.value = budgetMax !== null && budgetMax !== undefined ? String(budgetMax) : "";

  toggleShoppingAssistant(true);
  runShoppingAssistant();
}

function resetShoppingAssistant() {
  const queryEl = document.getElementById("shopping-query-input");
  const minEl = document.getElementById("shopping-budget-min");
  const maxEl = document.getElementById("shopping-budget-max");
  const clearBtn = document.getElementById("shopping-clear-btn");
  const statusEl = document.getElementById("shopping-status-banner");
  const resultsEl = document.getElementById("shopping-ai-results");

  if (queryEl) queryEl.value = "";
  if (minEl) minEl.value = "";
  if (maxEl) maxEl.value = "";
  if (clearBtn) clearBtn.classList.add("hidden");
  if (statusEl) {
    statusEl.innerHTML = "";
    statusEl.className = "shopping-status-banner hidden";
  }
  if (resultsEl) {
    resultsEl.innerHTML = "";
    resultsEl.classList.add("hidden");
  }
  _shoppingUiState.itemMap = {};
}

function openShoppingListing(id) {
  const cached = _shoppingUiState.itemMap[id] || products.find((p) => p.id === id) || null;
  if (!id) return;
  openProduct(id, cached);
}

function _setShoppingStatus(message, tone = "info", includeLoginBtn = false) {
  const el = document.getElementById("shopping-status-banner");
  if (!el) return;
  if (!message) {
    el.innerHTML = "";
    el.className = "shopping-status-banner hidden";
    return;
  }
  el.className = `shopping-status-banner ${tone}`;
  el.innerHTML = `
    <span>${esc(message)}</span>
    ${includeLoginBtn ? `<button type="button" class="btn btn-outline btn-xs" onclick="window.UI && window.UI.openAuthModal('signin')">Log in for Gemini AI</button>` : ""}
  `;
}

function parseShoppingQueryLocal(rawQuery, explicitMin, explicitMax) {
  const query = String(rawQuery || "").trim();
  const normalized = query.toLowerCase().replace(/,/g, "");

  let budgetMin = explicitMin !== null && explicitMin !== "" && Number.isFinite(Number(explicitMin))
    ? Number(explicitMin)
    : null;
  let budgetMax = explicitMax !== null && explicitMax !== "" && Number.isFinite(Number(explicitMax))
    ? Number(explicitMax)
    : null;

  const betweenMatch = normalized.match(/(?:between|from)?\s*(?:rs\.?|inr|₹)?\s*(\d{1,7})\s*(?:to|-|and)\s*(?:rs\.?|inr|₹)?\s*(\d{1,7})/i);
  if (betweenMatch) {
    const a = Number(betweenMatch[1]);
    const b = Number(betweenMatch[2]);
    if (budgetMin === null) budgetMin = Math.min(a, b);
    if (budgetMax === null) budgetMax = Math.max(a, b);
  }

  if (budgetMax === null) {
    const underMatch = normalized.match(/(?:under|below|less\s*than|within|max(?:imum)?|up\s*to)\s*(?:rs\.?|inr|₹)?\s*(\d{1,7})/i);
    if (underMatch) budgetMax = Number(underMatch[1]);
  }

  if (budgetMin === null) {
    const overMatch = normalized.match(/(?:above|over|more\s*than|min(?:imum)?|at\s*least)\s*(?:rs\.?|inr|₹)?\s*(\d{1,7})/i);
    if (overMatch) budgetMin = Number(overMatch[1]);
  }

  const categoryRules = [
    ["Books", /\b(books?|textbooks?|notes?|ncert|novels?|study\s*gear|study)\b/i],
    ["Electronics", /\b(electronics?|laptops?|phones?|iphones?|mobiles?|mouse|mice|keyboards?|calculators?|earphones?|headphones?|chargers?|tablets?|cameras?|smartwatch|watch|speakers?|monitors?|earbuds)\b/i],
    ["Stationery", /\b(stationery|pens?|notebooks?|drafters?|calculators?|folders?|markers?|geometry)\b/i],
    ["Furniture", /\b(furniture|chairs?|tables?|desks?|shelves?|shelf|racks?|stools?)\b/i],
    ["Sports", /\b(sports?|bats?|rackets?|racquets?|badminton|football|cricket|cycles?|bicycles?|dumbbells?|gym)\b/i],
    ["Hostel Essentials", /\b(hostel|kettles?|lamps?|mattress|pillows?|buckets?|mirrors?|irons?|fans?|coolers?|curtains?)\b/i],
    ["Clothing", /\b(clothing|clothes?|jackets?|hoodies?|shirts?|t-?shirts?|jeans?|shoes?|blazers?|lab\s*coats?)\b/i],
  ];

  let category = null;
  for (const [catName, regex] of categoryRules) {
    if (regex.test(normalized)) {
      category = catName;
      break;
    }
  }

  const rawTokens = normalized
    .replace(/₹/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const keywords = rawTokens.filter((tok) => {
    if (SHOPPING_STOP_WORDS.has(tok)) return false;
    if (/^\d+$/.test(tok)) return false;
    if (tok.length <= 1) return false;
    return true;
  });

  return { query, category, budgetMin, budgetMax, keywords };
}

function _buildDbShoppingComparison(rawQuery, campus, explicitMin, explicitMax) {
  const parsed = parseShoppingQueryLocal(rawQuery, explicitMin, explicitMax);

  // Strictly ACTIVE listings on CampusKart only
  const activePool = (products || []).filter((p) => {
    if (!p || (p.status || "ACTIVE") !== "ACTIVE") return false;
    if (campus && campus !== "all" && (p.campus || "lpu") !== campus) return false;
    return true;
  });

  const hasSpecificTokens = parsed.keywords.length > 0 || Boolean(parsed.category);

  let relevant = [];
  if (!hasSpecificTokens) {
    relevant = activePool.map((item) => ({ item, score: 1 }));
  } else {
    relevant = activePool
      .map((item) => {
        const titleLower = String(item.title || "").toLowerCase();
        const descLower = String(item.description || "").toLowerCase();
        const catLower = String(item.category || "").toLowerCase();
        const condLower = String(item.condition || "").toLowerCase();
        const locLower = String(item.pickupLocation || "").toLowerCase();
        const combined = `${titleLower} ${descLower} ${catLower} ${condLower} ${locLower}`;

        let score = 0;
        if (parsed.category && catLower === parsed.category.toLowerCase()) {
          score += 5;
        }
        for (const kw of parsed.keywords) {
          if (titleLower.includes(kw)) score += 6;
          else if (catLower.includes(kw)) score += 3;
          else if (descLower.includes(kw) || locLower.includes(kw) || condLower.includes(kw)) score += 2;
        }

        // Handle plural vs singular simple stem (e.g., "headphones" vs "headphone", "books" vs "book")
        if (score === 0) {
          for (const kw of parsed.keywords) {
            const stem = kw.endsWith("s") && kw.length > 3 ? kw.slice(0, -1) : kw;
            if (combined.includes(stem)) score += 2;
          }
        }
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.price - b.item.price);
  }

  const allRelevant = relevant.map((r) => ({
    ...r.item,
    sellerName: r.item.seller || r.item.sellerName || "Campus Student",
  }));

  const withinBudget = allRelevant.filter((item) => {
    if (parsed.budgetMin !== null && Number(item.price) < parsed.budgetMin) return false;
    if (parsed.budgetMax !== null && Number(item.price) > parsed.budgetMax) return false;
    return true;
  });

  const overBudgetAlternatives = parsed.budgetMax !== null
    ? allRelevant
      .filter((item) => Number(item.price) > parsed.budgetMax)
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 4)
    : [];

  if (withinBudget.length === 0) {
    const emptyMsg = parsed.budgetMax !== null && overBudgetAlternatives.length > 0
      ? `No matching products under ₹${parsed.budgetMax.toLocaleString("en-IN")} are currently available on CampusKart.`
      : "No matching products are currently available on CampusKart.";

    return {
      source: "database",
      model: null,
      parsed,
      noMatches: true,
      sameTopPick: false,
      emptyMessage: emptyMsg,
      cheapest: null,
      cheapestReason: "",
      bestValue: null,
      bestValueReason: "",
      comparisonSummary: overBudgetAlternatives.length > 0
        ? `No active CampusKart listings fit within ₹${parsed.budgetMax.toLocaleString("en-IN")}, though ${overBudgetAlternatives.length} higher-priced listing(s) matched below.`
        : "No active CampusKart listings matched your request.",
      advice: parsed.budgetMax !== null
        ? "Try increasing your maximum budget or browsing all categories on CampusKart."
        : "Try broader keywords or switch to All Campuses to see more student listings.",
      matches: [],
      overBudgetAlternatives,
    };
  }

  const byCheapest = [...withinBudget].sort((a, b) => {
    if (Number(a.price) !== Number(b.price)) return Number(a.price) - Number(b.price);
    const condDiff = (SHOPPING_CONDITION_SCORES[b.condition] || 1) - (SHOPPING_CONDITION_SCORES[a.condition] || 1);
    if (condDiff !== 0) return condDiff;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });

  const cheapest = byCheapest[0];
  const minPrice = Math.max(1, Number(cheapest.price || 1));

  // Best value: balance real condition, original-price savings, detail quality, and relative price
  const scoredValue = withinBudget.map((item) => {
    const price = Math.max(1, Number(item.price || 1));
    const condScore = SHOPPING_CONDITION_SCORES[item.condition] || 1;
    const discountPct = item.originalPrice && item.originalPrice > price
      ? Math.min(0.8, (item.originalPrice - price) / item.originalPrice)
      : 0;
    const hasDetails = String(item.description || "").trim().length >= 15 ? 0.5 : 0;
    const priceFactor = minPrice / price; // 1.0 for cheapest, lower as price rises
    const valueScore = (condScore * 1.35) + (discountPct * 3.0) + (priceFactor * 2.4) + hasDetails;
    return { item, valueScore, discountPct };
  }).sort((a, b) => b.valueScore - a.valueScore || Number(a.item.price) - Number(b.item.price));

  const topValueEntry = scoredValue[0];
  const bestValue = topValueEntry ? topValueEntry.item : null;
  const sameTopPick = Boolean(cheapest && bestValue && cheapest.id === bestValue.id);

  const cheapestReason = `Lowest active price on CampusKart at ₹${Number(cheapest.price).toLocaleString("en-IN")} (${cheapest.condition} condition).`;

  let bestValueReason = "";
  if (bestValue) {
    const discountNote = bestValue.originalPrice && bestValue.originalPrice > bestValue.price
      ? ` — ${Math.round(((bestValue.originalPrice - bestValue.price) / bestValue.originalPrice) * 100)}% off original ₹${Number(bestValue.originalPrice).toLocaleString("en-IN")}`
      : "";
    bestValueReason = sameTopPick
      ? `Also our Best Value pick: lowest ₹${Number(bestValue.price).toLocaleString("en-IN")} price paired with ${bestValue.condition} condition${discountNote}.`
      : `Balances ${bestValue.condition} condition with ₹${Number(bestValue.price).toLocaleString("en-IN")} pricing${discountNote}.`;
  }

  let comparisonSummary = "";
  if (withinBudget.length === 1) {
    comparisonSummary = `Found 1 active matching listing on CampusKart: ${cheapest.title} at ₹${Number(cheapest.price).toLocaleString("en-IN")} (${cheapest.condition}).`;
  } else if (sameTopPick) {
    comparisonSummary = `Compared ${withinBudget.length} active CampusKart listings. ${cheapest.title} is both the cheapest and the best value at ₹${Number(cheapest.price).toLocaleString("en-IN")}.`;
  } else {
    comparisonSummary = `Compared ${withinBudget.length} active CampusKart listings. ${cheapest.title} is cheapest (₹${Number(cheapest.price).toLocaleString("en-IN")}), while ${bestValue.title} offers the best overall value (₹${Number(bestValue.price).toLocaleString("en-IN")}, ${bestValue.condition}).`;
  }

  return {
    source: "database",
    model: null,
    parsed,
    noMatches: false,
    sameTopPick,
    emptyMessage: null,
    cheapest,
    cheapestReason,
    bestValue,
    bestValueReason,
    comparisonSummary,
    advice: "Inspect items in person at a busy campus pickup spot before paying.",
    matches: byCheapest,
    overBudgetAlternatives,
  };
}

function _renderShoppingPickCard(item, kind, reasonText, badgeText) {
  if (!item) return "";
  _shoppingUiState.itemMap[item.id] = item;
  const imgSrc = item.image || (Array.isArray(item.imageUrls) && item.imageUrls[0]) || CATEGORY_FALLBACKS[item.category] || CATEGORY_FALLBACKS.Other;
  const sellerName = item.sellerName || item.seller || "Campus Student";
  const campusName = window.CK_CAMPUS ? window.CK_CAMPUS.getName(item.campus || "lpu") : (item.campus || "Campus");
  const originalHtml = item.originalPrice && Number(item.originalPrice) > Number(item.price)
    ? `<span class="shopping-item-original">₹${Number(item.originalPrice).toLocaleString("en-IN")}</span>`
    : "";

  return `
    <div class="shopping-pick-card ${kind}">
      <span class="shopping-pick-badge ${kind}">${esc(badgeText)}</span>
      <div class="shopping-item-row">
        <img
          class="shopping-item-thumb"
          src="${esc(imgSrc)}"
          alt="${esc(item.title)}"
          onerror="imgFallback(this,'${esc(item.category || "Other")}')"
        />
        <div class="shopping-item-info">
          <div class="shopping-item-title">${esc(item.title)}</div>
          <div class="shopping-item-price-row">
            <span class="shopping-item-price">₹${Number(item.price || 0).toLocaleString("en-IN")}</span>
            ${originalHtml}
          </div>
          <div class="shopping-item-meta">${esc(item.condition)} · ${esc(campusName)} · Seller: ${esc(sellerName)}</div>
        </div>
      </div>
      ${reasonText ? `<p class="shopping-pick-reason">${esc(reasonText)}</p>` : ""}
      <div>
        <button type="button" class="btn btn-outline btn-xs" onclick="openShoppingListing('${esc(item.id)}')">
          View Listing
        </button>
      </div>
    </div>
  `;
}

function _renderShoppingMatchMiniCard(item, tag = "") {
  _shoppingUiState.itemMap[item.id] = item;
  const imgSrc = item.image || (Array.isArray(item.imageUrls) && item.imageUrls[0]) || CATEGORY_FALLBACKS[item.category] || CATEGORY_FALLBACKS.Other;
  const sellerName = item.sellerName || item.seller || "Campus Student";
  return `
    <div class="shopping-pick-card">
      ${tag ? `<span class="shopping-meta-pill">${esc(tag)}</span>` : ""}
      <div class="shopping-item-row">
        <img
          class="shopping-item-thumb"
          src="${esc(imgSrc)}"
          alt="${esc(item.title)}"
          onerror="imgFallback(this,'${esc(item.category || "Other")}')"
        />
        <div class="shopping-item-info">
          <div class="shopping-item-title">${esc(item.title)}</div>
          <div class="shopping-item-price-row">
            <span class="shopping-item-price">₹${Number(item.price || 0).toLocaleString("en-IN")}</span>
          </div>
          <div class="shopping-item-meta">${esc(item.condition)} · ${esc(item.pickupLocation || "Campus")} · ${esc(sellerName)}</div>
        </div>
      </div>
      ${item.reason ? `<p class="shopping-pick-reason">${esc(item.reason)}</p>` : ""}
      <div>
        <button type="button" class="btn btn-outline btn-xs" onclick="openShoppingListing('${esc(item.id)}')">
          View Listing
        </button>
      </div>
    </div>
  `;
}

function _renderShoppingAssistantResults(data) {
  const resultsEl = document.getElementById("shopping-ai-results");
  const clearBtn = document.getElementById("shopping-clear-btn");
  if (!resultsEl) return;

  _shoppingUiState.itemMap = {};
  resultsEl.classList.remove("hidden");
  if (clearBtn) clearBtn.classList.remove("hidden");

  const parsed = data.parsed || {};
  const matches = Array.isArray(data.matches) ? data.matches.filter((m) => (m.status || "ACTIVE") === "ACTIVE") : [];
  const overBudget = Array.isArray(data.overBudgetAlternatives)
    ? data.overBudgetAlternatives.filter((m) => (m.status || "ACTIVE") === "ACTIVE")
    : [];

  const sourceLabel = data.source === "gemini"
    ? "Gemini AI + Live DB"
    : "CampusKart DB Search";

  const budgetPill = parsed.budgetMin != null && parsed.budgetMax != null
    ? `Budget: ₹${Number(parsed.budgetMin).toLocaleString("en-IN")} – ₹${Number(parsed.budgetMax).toLocaleString("en-IN")}`
    : parsed.budgetMax != null
      ? `Max Budget: ₹${Number(parsed.budgetMax).toLocaleString("en-IN")}`
      : parsed.budgetMin != null
        ? `Min Budget: ₹${Number(parsed.budgetMin).toLocaleString("en-IN")}`
        : "";

  const metaPillsHtml = `
    <div class="shopping-summary-head">
      <div class="shopping-meta-pills">
        <span class="shopping-meta-pill ${data.source === "gemini" ? "source-ai" : ""}">${esc(sourceLabel)}</span>
        ${parsed.category ? `<span class="shopping-meta-pill">Category: ${esc(parsed.category)}</span>` : ""}
        ${budgetPill ? `<span class="shopping-meta-pill">${esc(budgetPill)}</span>` : ""}
        <span class="shopping-meta-pill">${matches.length} active match${matches.length === 1 ? "" : "es"}</span>
      </div>
    </div>
  `;

  if (data.noMatches || matches.length === 0) {
    const emptyText = data.emptyMessage || "No matching products are currently available on CampusKart.";
    const overBudgetHtml = overBudget.length > 0
      ? `
        <div class="shopping-overbudget-box">
          <h4>Above your ₹${Number(parsed.budgetMax || 0).toLocaleString("en-IN")} budget — Closest CampusKart alternatives</h4>
          <div class="shopping-matches-list">
            ${overBudget.map((item) => _renderShoppingMatchMiniCard(item, "Over Budget")).join("")}
          </div>
        </div>
      `
      : "";

    resultsEl.innerHTML = `
      ${metaPillsHtml}
      <div class="shopping-empty-state">
        <p>${esc(emptyText)}</p>
        <span>${esc(data.advice || "All suggestions are checked strictly against active CampusKart student listings.")}</span>
      </div>
      ${overBudgetHtml}
    `;
    return;
  }

  let spotlightHtml = "";
  if (data.cheapest && data.sameTopPick) {
    spotlightHtml = `
      <div class="shopping-spotlight-grid single">
        ${_renderShoppingPickCard(
          data.cheapest,
          "cheapest",
          data.bestValueReason || data.cheapestReason,
          "Cheapest & Best Value",
        )}
      </div>
    `;
  } else {
    const cards = [];
    if (data.cheapest) {
      cards.push(_renderShoppingPickCard(data.cheapest, "cheapest", data.cheapestReason, "Cheapest Match"));
    }
    if (data.bestValue) {
      cards.push(_renderShoppingPickCard(data.bestValue, "best-value", data.bestValueReason, "Best Value"));
    }
    if (cards.length > 0) {
      spotlightHtml = `<div class="shopping-spotlight-grid ${cards.length === 1 ? "single" : ""}">${cards.join("")}</div>`;
    }
  }

  const allMatchesHtml = matches.length > 0
    ? `
      <div>
        <div class="shopping-section-label">Active CampusKart Matches (${matches.length})</div>
        <div class="shopping-matches-list">
          ${matches.map((item) => {
            const label = data.cheapest && item.id === data.cheapest.id
              ? (data.sameTopPick ? "Cheapest + Best Value" : "Cheapest")
              : (data.bestValue && item.id === data.bestValue.id ? "Best Value" : "");
            return _renderShoppingMatchMiniCard(item, label);
          }).join("")}
        </div>
      </div>
    `
    : "";

  const overBudgetHtml = overBudget.length > 0
    ? `
      <div class="shopping-overbudget-box">
        <h4>Above your budget — Other matching CampusKart listings</h4>
        <div class="shopping-matches-list">
          ${overBudget.map((item) => _renderShoppingMatchMiniCard(item, "Above Budget")).join("")}
        </div>
      </div>
    `
    : "";

  resultsEl.innerHTML = `
    ${metaPillsHtml}
    ${data.comparisonSummary ? `<div class="shopping-comparison-note">${esc(data.comparisonSummary)}</div>` : ""}
    ${spotlightHtml}
    ${!data.bestValue && matches.length > 0 ? `<p class="shopping-item-meta">Best Value was not forced because available details were insufficient to compare fairly.</p>` : ""}
    ${allMatchesHtml}
    ${overBudgetHtml}
    ${data.advice ? `<p class="shopping-item-meta">${esc(data.advice)}</p>` : ""}
  `;
}

function handleShoppingAssistantSubmit(event) {
  if (event) event.preventDefault();
  runShoppingAssistant();
}

async function runShoppingAssistant() {
  if (_shoppingUiState.busy) return;

  const queryEl = document.getElementById("shopping-query-input");
  const minEl = document.getElementById("shopping-budget-min");
  const maxEl = document.getElementById("shopping-budget-max");
  const submitBtn = document.getElementById("shopping-submit-btn");

  const query = (queryEl ? queryEl.value : "").trim();
  const minRaw = minEl ? minEl.value.trim() : "";
  const maxRaw = maxEl ? maxEl.value.trim() : "";
  const budgetMin = minRaw !== "" ? Number(minRaw) : null;
  const budgetMax = maxRaw !== "" ? Number(maxRaw) : null;

  if (!query && budgetMin === null && budgetMax === null) {
    _setShoppingStatus("Enter a product keyword or budget to search CampusKart listings.", "warning");
    return;
  }

  if ((budgetMin !== null && (!Number.isFinite(budgetMin) || budgetMin < 0))
    || (budgetMax !== null && (!Number.isFinite(budgetMax) || budgetMax <= 0))) {
    _setShoppingStatus("Enter a valid non-negative minimum or positive maximum ₹ budget.", "warning");
    return;
  }

  if (budgetMin !== null && budgetMax !== null && budgetMin > budgetMax) {
    _setShoppingStatus("Minimum budget cannot exceed maximum budget.", "warning");
    return;
  }

  const campusEl = document.getElementById("explore-campus-filter");
  const campus = (campusEl && campusEl.value) ? campusEl.value : (selectedCampusId || "all");

  const seq = ++_shoppingUiState.seq;
  _shoppingUiState.busy = true;
  if (submitBtn) submitBtn.disabled = true;

  try {
    if (!products || products.length === 0) {
      await loadProducts();
    }
    if (seq !== _shoppingUiState.seq) return;

    const dbComparison = _buildDbShoppingComparison(query, campus, budgetMin, budgetMax);
    const authed = Boolean(window.AUTH && window.AUTH.isAuthenticated());
    const geminiEnabled = Boolean(window.APP_CONFIG && window.APP_CONFIG.GEMINI_ENABLED);

    if (!authed || !geminiEnabled) {
      _renderShoppingAssistantResults(dbComparison);
      _setShoppingStatus(
        "Showing live CampusKart database search & price comparison (available to all visitors). Log in to unlock Gemini AI shopping insights.",
        "info",
        !authed,
      );
      return;
    }

    _setShoppingStatus("Comparing active CampusKart listings with Gemini AI…", "info");
    const effectiveQuery = query || (budgetMax !== null ? `Items under ₹${budgetMax}` : `Items from ₹${budgetMin}`);
    const aiRes = await window.API.askShoppingAssistant({
      query: effectiveQuery,
      campus,
      budgetMin,
      budgetMax,
    });

    if (seq !== _shoppingUiState.seq) return;

    if (aiRes.data && !aiRes.error) {
      _renderShoppingAssistantResults(aiRes.data);
      _setShoppingStatus("Gemini AI comparison verified against live CampusKart listings.", "info");
      return;
    }

    if (aiRes.validationError) {
      _setShoppingStatus(aiRes.error || "Please refine your search query or budget.", "warning");
      return;
    }

    // Honest graceful fallback to real DB comparison when Edge Function is unavailable or quota-limited
    _renderShoppingAssistantResults(dbComparison);
    _setShoppingStatus(
      `${aiRes.error || "Gemini AI is unavailable right now."} Showing live CampusKart database comparison instead.`,
      aiRes.quotaExceeded ? "warning" : "info",
    );
  } finally {
    if (seq === _shoppingUiState.seq) {
      _shoppingUiState.busy = false;
      if (submitBtn) submitBtn.disabled = false;
      safeCreateIcons();
    }
  }
}

/* ─────────────────────────────────────
   PHASE 6: GEMINI CHAT ASSISTANCE
   Strictly conversation-scoped & manual send only.
───────────────────────────────────── */
const _chatAiState = {
  open: false,
  busy: false,
  seq: 0,
  pendingSuggestion: "",
  activeConvId: null,
  lastAction: null,
};

function _scanLocalChatSafety(messages = [], draft = "", listingStatus = "ACTIVE") {
  const combined = [
    String(draft || ""),
    ...(Array.isArray(messages) ? messages.map((m) => String(m?.body || "")) : []),
  ].join("\n").toLowerCase();

  const warnings = [];
  if (/\b(otp|upi\s*pin|mpin|scan\s*qr|qr\s*code|collect\s*request|request\s*money|verify\s*link|kyc)\b/i.test(combined)) {
    warnings.push("Safety alert: Never scan unknown QR codes, share OTPs/UPI PINs, or approve payment requests to 'receive' money.");
  }
  if (/\b(advance|booking\s*amount|token\s*money|pay\s*first|pay\s*half|deposit\s*first|gift\s*card)\b/i.test(combined)) {
    warnings.push("Safety alert: Avoid sending advance payments before inspecting the product in person on campus.");
  }
  if (/\b(courier|parcel|ship|shipping|dtdc|delhivery|outside\s*campus)\b/i.test(combined)) {
    warnings.push("Safety tip: CampusKart is meant for face-to-face on-campus handoffs rather than courier shipping.");
  }
  if (listingStatus === "RESERVED" && warnings.length < 2) {
    warnings.push("Pickup note: This listing is marked RESERVED — confirm pickup time & campus spot clearly.");
  }
  return warnings;
}

function refreshChatSafetyBanner(extraHints = []) {
  const banner = document.getElementById("chat-safety-banner");
  if (!banner) return;

  const conv = conversations.find((c) => c.id === activeConvId);
  const input = document.getElementById("chat-message-input");
  const draft = input ? input.value : "";

  const localWarnings = _scanLocalChatSafety(activeChatMessages, draft, conv?.listingStatus || "ACTIVE");
  const merged = [];
  const seen = new Set();
  for (const w of [...localWarnings, ...(Array.isArray(extraHints) ? extraHints : [])]) {
    const clean = String(w || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(clean);
    if (merged.length >= 2) break;
  }

  if (merged.length === 0) {
    banner.innerHTML = "";
    banner.classList.add("hidden");
    return;
  }

  banner.classList.remove("hidden");
  banner.innerHTML = `<i data-lucide="shield-alert"></i><span>${esc(merged.join(" "))}</span>`;
  safeCreateIcons();
}

function resetChatAiForConversation(conv, isReadOnly) {
  _chatAiState.pendingSuggestion = "";
  _chatAiState.activeConvId = conv ? conv.id : null;
  _chatAiState.seq++;
  _chatAiState.busy = false;

  const roleLabel = document.getElementById("chat-ai-role-btn-label");
  if (roleLabel) {
    roleLabel.textContent = conv && conv.isBuyer ? "Buyer Questions" : "Share Item Info";
  }

  document.querySelectorAll(".chat-ai-action-btn").forEach((btn) => {
    const action = btn.dataset.chatAction;
    if (action === "summarize") {
      btn.disabled = false;
    } else {
      btn.disabled = Boolean(isReadOnly);
    }
  });

  const body = document.getElementById("chat-ai-body");
  const statusEl = document.getElementById("chat-ai-status");
  const resultsEl = document.getElementById("chat-ai-results");
  const confirmEl = document.getElementById("chat-draft-confirm");

  if (statusEl) {
    statusEl.textContent = "";
    statusEl.className = "chat-ai-status hidden";
  }
  if (resultsEl) resultsEl.innerHTML = "";
  if (confirmEl) confirmEl.classList.add("hidden");
  if (body) body.classList.add("hidden");

  const toggleBtn = document.getElementById("chat-ai-toggle-btn");
  _chatAiState.open = false;
  if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
}

function toggleChatAiPanel(forceOpen) {
  const body = document.getElementById("chat-ai-body");
  const toggleBtn = document.getElementById("chat-ai-toggle-btn");
  if (!body) return;

  const nextOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : body.classList.contains("hidden");

  _chatAiState.open = nextOpen;
  body.classList.toggle("hidden", !nextOpen);
  if (toggleBtn) toggleBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");

  const resultsEl = document.getElementById("chat-ai-results");
  const statusEl = document.getElementById("chat-ai-status");
  if (nextOpen && resultsEl && !resultsEl.innerHTML.trim() && statusEl && statusEl.classList.contains("hidden")) {
    statusEl.textContent = "Choose an action above (Suggest Reply, Negotiation Help, Questions, Improve Message, or Summarize Chat). Messages are never sent automatically.";
    statusEl.className = "chat-ai-status";
  }
}

function _buildLocalChatTemplates(conv, action, draft) {
  const title = (conv && conv.listingTitle) || "this item";
  const price = conv && conv.listingPrice ? `₹${Number(conv.listingPrice).toLocaleString("en-IN")}` : "your listed price";
  const isBuyer = conv ? Boolean(conv.isBuyer) : true;

  if (action === "summarize") {
    const count = activeChatMessages.length;
    const latest = count ? activeChatMessages[count - 1].body : "No messages exchanged yet.";
    return {
      summary: count
        ? `${count} message(s) in this chat about ${title} (${price}). Latest note: "${latest.slice(0, 140)}"`
        : `No messages yet for ${title} (${price}).`,
      suggestions: isBuyer
        ? [`Hi, is ${title} still available? When and where on campus can we meet to inspect it?`]
        : [`Hi! ${title} is available for ${price}. Let me know what campus pickup slot suits you.`],
    };
  }

  if (action === "improve_message") {
    const cleanDraft = String(draft || "").trim();
    return {
      summary: null,
      suggestions: [
        cleanDraft,
        isBuyer
          ? `Hi! ${cleanDraft} Also let me know a convenient campus spot and time to inspect ${title}.`
          : `Hi! ${cleanDraft} Happy to meet at a public spot on campus for pickup.`,
      ].filter(Boolean),
    };
  }

  if (action === "negotiation") {
    return {
      summary: null,
      suggestions: isBuyer
        ? [
            `Hi! I'm really interested in ${title}. If everything looks good during campus inspection, would you consider a slightly lower price?`,
            `Could you share if there's any room for negotiation on ${price} for quick on-campus pickup?`,
          ]
        : [
            `Thanks for reaching out! ${price} is already priced fairly for ${title}, and we can inspect it together on campus.`,
            `I can keep a small campus-pickup discount open if you can collect ${title} today.`,
          ],
    };
  }

  if (action === "buyer_questions") {
    return {
      summary: null,
      suggestions: isBuyer
        ? [
            `Hi! Could you share how old ${title} is and if there are any scratches or defects?`,
            `Does ${title} include all original accessories, and where on campus is best to meet?`,
          ]
        : [
            `${title} is in the condition listed and ready for inspection on campus before you pay.`,
            `Let me know if you'd like specific photos or pickup timing details at a hostel/academic block.`,
          ],
    };
  }

  return {
    summary: null,
    suggestions: isBuyer
      ? [
          `Hi! Is ${title} still available for ${price}?`,
          `When are you free on campus today or tomorrow so I can take a look?`,
        ]
      : [
          `Hi! Yes, ${title} is still available for ${price}. When would you like to meet on campus?`,
          `Happy to answer any questions or meet at a convenient public campus spot.`,
        ],
  };
}

function _renderChatAiResult({ action, summary = null, suggestions = [], safetyHints = [], disclaimer = "", isFallback = false }) {
  const resultsEl = document.getElementById("chat-ai-results");
  if (!resultsEl) return;

  const list = Array.isArray(suggestions) ? suggestions : [];
  const summaryHtml = summary
    ? `<div class="chat-ai-summary-card"><strong>Chat Summary:</strong> ${esc(summary)}</div>`
    : "";

  const cardsHtml = list.map((text, idx) => `
    <div class="chat-ai-suggestion-card">
      <textarea
        class="chat-ai-suggestion-input"
        id="chat-ai-sug-${idx}"
        rows="2"
        maxlength="1000"
        aria-label="Editable AI message suggestion ${idx + 1}"
      >${esc(text)}</textarea>
      <div class="chat-ai-suggestion-actions">
        <button type="button" class="btn btn-outline btn-xs" onclick="copyChatAiSuggestion(${idx})">Copy</button>
        <button type="button" class="btn btn-primary btn-xs" onclick="insertChatAiSuggestion(${idx})">Insert into Chat</button>
      </div>
    </div>
  `).join("");

  const note = disclaimer || (isFallback
    ? "Quick starter templates — review and edit before sending. Messages are never sent automatically."
    : "AI suggestions only — review and edit before sending. Messages are never sent automatically.");

  resultsEl.innerHTML = `
    ${summaryHtml}
    ${cardsHtml || (action !== "summarize" ? `<div class="chat-ai-status">No suggestions returned. Try writing a quick message directly.</div>` : "")}
    <div class="chat-ai-disclaimer">${esc(note)}</div>
  `;

  if (Array.isArray(safetyHints) && safetyHints.length > 0) {
    refreshChatSafetyBanner(safetyHints);
  }
}

async function runChatAssistant(action) {
  if (_chatAiState.busy) return;
  if (!activeConvId) {
    showToast("Open a conversation first.", "info");
    return;
  }

  const conv = conversations.find((c) => c.id === activeConvId);
  if (!conv) return;

  const isReadOnly = conv.listingStatus === "SOLD" || conv.listingStatus === "REMOVED";
  if (isReadOnly && action !== "summarize") {
    showToast("This listing is closed. Only chat summary is available.", "info");
    return;
  }

  const inputEl = document.getElementById("chat-message-input");
  const draft = inputEl ? inputEl.value.trim() : "";

  toggleChatAiPanel(true);

  const statusEl = document.getElementById("chat-ai-status");
  const confirmEl = document.getElementById("chat-draft-confirm");
  if (confirmEl) confirmEl.classList.add("hidden");

  if (action === "improve_message" && !draft) {
    if (statusEl) {
      statusEl.textContent = "Type your draft in the message box first, then click Improve Message.";
      statusEl.className = "chat-ai-status warning";
    }
    if (inputEl) inputEl.focus();
    return;
  }

  const seq = ++_chatAiState.seq;
  _chatAiState.busy = true;
  _chatAiState.lastAction = action;
  document.querySelectorAll(".chat-ai-action-btn").forEach((b) => { b.disabled = true; });

  if (statusEl) {
    statusEl.textContent = "Generating AI suggestions for this conversation…";
    statusEl.className = "chat-ai-status";
  }

  try {
    const res = await window.API.askChatAssistant({
      conversationId: activeConvId,
      action,
      draft,
    });

    if (seq !== _chatAiState.seq) return;

    if (res.data && !res.error) {
      if (statusEl) {
        statusEl.textContent = "Suggestions ready. Edit below before inserting — nothing is sent automatically.";
        statusEl.className = "chat-ai-status";
      }
      _renderChatAiResult(res.data);
      return;
    }

    if (res.validationError || res.forbidden) {
      if (statusEl) {
        statusEl.textContent = res.error || "Could not run AI assistant for this request.";
        statusEl.className = "chat-ai-status warning";
      }
      return;
    }

    const fallback = _buildLocalChatTemplates(conv, action, draft);
    if (statusEl) {
      statusEl.textContent = `${res.error || "Gemini AI is unavailable right now."} Showing quick local templates instead — normal chat works normally.`;
      statusEl.className = "chat-ai-status warning";
    }
    _renderChatAiResult({
      action,
      summary: fallback.summary,
      suggestions: fallback.suggestions,
      isFallback: true,
    });
  } finally {
    if (seq === _chatAiState.seq) {
      _chatAiState.busy = false;
      const currentConv = conversations.find((c) => c.id === activeConvId);
      const closed = currentConv && (currentConv.listingStatus === "SOLD" || currentConv.listingStatus === "REMOVED");
      document.querySelectorAll(".chat-ai-action-btn").forEach((b) => {
        b.disabled = b.dataset.chatAction === "summarize" ? false : Boolean(closed);
      });
      safeCreateIcons();
    }
  }
}

async function copyChatAiSuggestion(idx) {
  const ta = document.getElementById(`chat-ai-sug-${idx}`);
  const text = ta ? ta.value.trim() : "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast("Suggestion copied to clipboard.", "success");
  } catch {
    showToast("Select and copy the text manually.", "info");
  }
}

function insertChatAiSuggestion(idx) {
  const ta = document.getElementById(`chat-ai-sug-${idx}`);
  const input = document.getElementById("chat-message-input");
  const confirmEl = document.getElementById("chat-draft-confirm");
  if (!ta || !input) return;

  if (input.disabled) {
    showToast("This conversation is read-only.", "info");
    return;
  }

  const text = ta.value.trim();
  if (!text) return;

  if (input.value.trim()) {
    _chatAiState.pendingSuggestion = text;
    if (confirmEl) confirmEl.classList.remove("hidden");
    return;
  }

  input.value = text;
  input.focus();
  refreshChatSafetyBanner();
  showToast("Inserted into message box — review and click Send when ready.", "info");
}

function confirmChatDraftOverwrite(mode) {
  const input = document.getElementById("chat-message-input");
  const confirmEl = document.getElementById("chat-draft-confirm");
  const pending = _chatAiState.pendingSuggestion;
  _chatAiState.pendingSuggestion = "";
  if (confirmEl) confirmEl.classList.add("hidden");

  if (!input || !pending || mode === "cancel") return;

  if (mode === "replace") {
    input.value = pending;
  } else if (mode === "append") {
    const existing = input.value.trim();
    input.value = existing ? `${existing} ${pending}` : pending;
  }
  input.focus();
  refreshChatSafetyBanner();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
