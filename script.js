/* ══════════════════════════════════════════════════════════════
   CAMPUSKART – SCRIPT  v2.0
   LPU-Exclusive Student Marketplace
   Vanilla JS | LocalStorage | No frameworks
   ══════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────
   CONSTANTS
───────────────────────────────────── */
const LPU_NAME  = "Lovely Professional University (LPU)";
const LPU_SHORT = "LPU, Phagwara";

const PICKUP_LOCATIONS = [
  "University Main Gate",
  "Academic Block",
  "Library Block",
  "Food Court",
  "Hostel",
  "Sports Complex",
  "Other",
];

/* ─────────────────────────────────────
   SAMPLE DATA  — LPU-exclusive, corrected images
───────────────────────────────────── */
const SAMPLE_PRODUCTS = [
  {
    id: "p1",
    title: "Engineering Mathematics (3rd Ed.) by R.D. Sharma",
    category: "Books",
    price: 250,
    originalPrice: 850,
    condition: "Good",
    description:
      "Complete Engineering Maths covering calculus, linear algebra and differential equations. Some pencil marks in first 50 pages, rest is clean. Useful for 1st and 2nd year B.Tech students across all branches.",
    seller: "Arjun Mehta",
    college: LPU_NAME,
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "p2",
    title: "Casio FX-991EX Scientific Calculator",
    category: "Electronics",
    price: 650,
    originalPrice: 1200,
    condition: "Like New",
    description:
      "Casio FX-991EX Classwiz with 552 functions. Barely used for one semester. All keys working perfectly. Original protective cover and slide-on case included. Ideal for engineering and science students.",
    seller: "Priya Nair",
    college: LPU_NAME,
    pickupLocation: "Academic Block",
    image: "https://images.unsplash.com/photo-1564939558297-fc396f18e5c7?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p3",
    title: "HP Monitor Stand & Laptop Riser (Adjustable)",
    category: "Electronics",
    price: 350,
    originalPrice: 700,
    condition: "Like New",
    description:
      "Adjustable aluminium laptop stand, fits 10–16 inch laptops. Foldable and portable. Bought 3 months ago for online classes. Keeps your posture right during long study sessions.",
    seller: "Vikram Singh",
    college: LPU_NAME,
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: "p4",
    title: "Redragon K552 Mechanical Keyboard (Red Switches)",
    category: "Electronics",
    price: 900,
    originalPrice: 1800,
    condition: "Good",
    description:
      "Compact TKL mechanical keyboard with Outemu Red switches. RGB backlight (5 modes), durable build. Used for 6 months for coding. All keys working. Light typing marks but structurally perfect.",
    seller: "Sneha Reddy",
    college: LPU_NAME,
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: "p5",
    title: "Wooden Study Table with Drawer (Foldable)",
    category: "Furniture",
    price: 1200,
    originalPrice: 2500,
    condition: "Good",
    description:
      "Solid wood study table 90×60 cm with one drawer and a small shelf for books. Foldable legs for easy transport. Minor surface scratches but very sturdy. Ideal for hostel rooms.",
    seller: "Mohammed Irfan",
    college: LPU_NAME,
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 7,
  },
  {
    id: "p6",
    title: "Wildcraft Backpack 35L (Campus Series)",
    category: "Hostel Essentials",
    price: 400,
    originalPrice: 1100,
    condition: "Good",
    description:
      "Wildcraft Campus 35L backpack in grey/blue. Multiple compartments, padded laptop sleeve, rain cover included. Used for 1 year — fading on straps but zips and compartments fully functional. Great for daily campus use.",
    seller: "Anjali Kulkarni",
    college: LPU_NAME,
    pickupLocation: "University Main Gate",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: "p7",
    title: "HC Verma – Concepts of Physics (Vol. 1 & 2)",
    category: "Books",
    price: 300,
    originalPrice: 700,
    condition: "Used",
    description:
      "Both volumes of HC Verma, the classic JEE and B.Sc Physics reference. Answers marked in pencil, some highlighting. Spine is intact. Perfect for first-year B.Sc / B.Tech Physics courses. Selling as a set only.",
    seller: "Rohan Verma",
    college: LPU_NAME,
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: "p8",
    title: "boAt Rockerz 450 Bluetooth Headphones",
    category: "Electronics",
    price: 750,
    originalPrice: 1500,
    condition: "Like New",
    description:
      "boAt Rockerz 450 over-ear wireless headphones, 15 hours battery life, 40mm drivers, foldable design. Only 2 months old. Used mostly in the hostel. Original charging cable included. No scratches.",
    seller: "Kavitha Rajan",
    college: LPU_NAME,
    pickupLocation: "Food Court",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p9",
    title: "Hero Sprint 26T Mountain Bicycle",
    category: "Sports",
    price: 2500,
    originalPrice: 6500,
    condition: "Good",
    description:
      "Hero Sprint 26-inch MTB with 21-speed Shimano gears. Disc brakes (front and rear), alloy rims. 3 years old but well-maintained. Recently serviced — new brake cables and tubes. Great for LPU campus commuting.",
    seller: "Deepak Patel",
    college: LPU_NAME,
    pickupLocation: "Sports Complex",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "p10",
    title: "Plastic Drawer Storage Organiser (3-tier)",
    category: "Hostel Essentials",
    price: 200,
    originalPrice: 550,
    condition: "Good",
    description:
      "3-drawer plastic storage unit, great for organising stationery, clothes and snacks in hostel rooms. Dimensions: 30×40×60 cm. Locks on each drawer. Minor cracks near bottom but fully functional.",
    seller: "Pooja Sharma",
    college: LPU_NAME,
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1558618047-f0a84a5f7c72?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 6,
  },
  {
    id: "p11",
    title: "Staedtler Compass Drawing Instruments Set",
    category: "Stationery",
    price: 150,
    originalPrice: 420,
    condition: "Like New",
    description:
      "Staedtler Mars engineering drawing set with compass, divider, set squares, protractor and pencils in a metal case. Used for one semester's engineering drawing course. All tools intact and sharp.",
    seller: "Nidhi Joshi",
    college: LPU_NAME,
    pickupLocation: "Academic Block",
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 8,
  },
  {
    id: "p12",
    title: "Philips Student Desk Lamp (USB + AC)",
    category: "Hostel Essentials",
    price: 300,
    originalPrice: 800,
    condition: "Like New",
    description:
      "Philips LED desk lamp with adjustable neck and brightness modes. USB charging port on base. Very power efficient, stays cool. Bought 4 months ago but moving to a room with overhead lights. Original box included.",
    seller: "Ramesh Gupta",
    college: LPU_NAME,
    pickupLocation: "Hostel",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: "p13",
    title: "Introduction to Algorithms (CLRS) – 3rd Edition",
    category: "Books",
    price: 550,
    originalPrice: 1800,
    condition: "Good",
    description:
      "Classic algorithms textbook by Cormen, Leiserson, Rivest and Stein. Some highlighting in first 6 chapters. Perfect for Data Structures and Algorithms courses, coding interview prep and competitive programming.",
    seller: "Aditya Kumar",
    college: LPU_NAME,
    pickupLocation: "Library Block",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&h=450&fit=crop",
    featured: true,
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: "p14",
    title: "Cricket Kit – Bat, Pads and Gloves",
    category: "Sports",
    price: 1800,
    originalPrice: 4500,
    condition: "Used",
    description:
      "Full junior cricket kit: SG English Willow bat (grade 2), padded keeping/batting gloves, pair of batting pads and grip. Used for 2 inter-college seasons. Bat has some edge damage but playable. Great value for a hostel cricket enthusiast.",
    seller: "Suresh Babu",
    college: LPU_NAME,
    pickupLocation: "Sports Complex",
    image: "https://images.unsplash.com/photo-1540747913346-19378fe8ef19?w=600&h=450&fit=crop",
    featured: false,
    createdAt: Date.now() - 86400000 * 9,
  },
];

/* Per-category fallback images used when a product has no image or its URL fails */
const CATEGORY_FALLBACKS = {
  Books:             "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&h=450&fit=crop",
  Electronics:       "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=450&fit=crop",
  Stationery:        "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=450&fit=crop",
  Furniture:         "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=450&fit=crop",
  Sports:            "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=450&fit=crop",
  "Hostel Essentials":"https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&h=450&fit=crop",
  Clothing:          "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=450&fit=crop",
  Other:             "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=450&fit=crop",
};

/* ─────────────────────────────────────
   CATEGORY CONFIG
───────────────────────────────────── */
const CATEGORIES = [
  { name: "Books",             icon: "book-open"   },
  { name: "Electronics",       icon: "monitor"     },
  { name: "Stationery",        icon: "pen-tool"    },
  { name: "Furniture",         icon: "armchair"    },
  { name: "Sports",            icon: "bike"        },
  { name: "Hostel Essentials", icon: "home"        },
  { name: "Clothing",          icon: "shirt"       },
  { name: "Other",             icon: "package"     },
];

/* ─────────────────────────────────────
   STATE
───────────────────────────────────── */
let currentPage    = "home";  // active page key
let currentProduct = null;    // product shown on detail page
let previousPage   = "home";  // used by back-button

let activeFilters = {
  categories:    [],
  conditions:    [],
  pickupLocations: [],
  priceMin:      null,
  priceMax:      null,
  sort:          "newest",
  search:        "",
};

let products     = [];   // sample + user listings merged
let wishlist     = [];   // array of product ids
let userListings = [];   // listings created by demo user
let reports      = [];   // submitted reports (demo)

/* ─────────────────────────────────────
   LUCIDE SAFETY WRAPPER
   Prevents crashes if the CDN fails to load
───────────────────────────────────── */
function safeCreateIcons() {
  try {
    if (typeof lucide !== "undefined" && lucide.createIcons) {
      lucide.createIcons();
    }
  } catch (err) {
    // Silently ignore icon-render failures — layout stays intact
  }
}

/* ─────────────────────────────────────
   LOCAL STORAGE — safe read/write helpers
───────────────────────────────────── */

function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Storage quota exceeded — notify once
    showToast("Storage full — some data may not be saved.", "error");
  }
}

/** Load all persisted data and run a migration to LPU affiliation */
function loadFromStorage() {
  userListings = lsGet("campuskart_listings", []);
  wishlist     = lsGet("campuskart_wishlist",  []);
  reports      = lsGet("campuskart_reports",   []);

  // ── Migration: update old user listings that reference other colleges ──
  let migrated = false;
  const knownOtherColleges = [
    "IIT Delhi","BITS Pilani","DTU","NIT Warangal","NIT Calicut",
    "Pune University","St. Stephen's College","Anna University",
    "SVNIT Surat","JNTU Hyderabad","COEP Pune","IIT Bombay",
    "BHU Varanasi","Osmania University","IIT",
  ];
  userListings = userListings.map(listing => {
    if (!listing.college || knownOtherColleges.some(c => listing.college.includes(c))) {
      migrated = true;
      return { ...listing, college: LPU_NAME };
    }
    // Also add pickupLocation if missing from old listings
    if (!listing.pickupLocation) {
      return { ...listing, pickupLocation: "University Main Gate" };
    }
    return listing;
  });
  if (migrated) lsSet("campuskart_listings", userListings);

  products = [...userListings, ...SAMPLE_PRODUCTS];
}

function saveListings() { lsSet("campuskart_listings", userListings); }
function saveWishlist()  { lsSet("campuskart_wishlist",  wishlist);    }
function saveReports()   { lsSet("campuskart_reports",   reports);     }

function loadProfile() {
  const stored = lsGet("campuskart_profile", null);
  if (!stored) return { name: "Demo Student", college: LPU_NAME };
  // Migrate old profile
  if (stored.college && stored.college !== LPU_NAME &&
      !stored.college.toLowerCase().includes("lpu")) {
    return { ...stored, college: LPU_NAME };
  }
  return stored;
}

function saveProfileData(data) { lsSet("campuskart_profile", data); }

/* ─────────────────────────────────────
   NAVIGATION
───────────────────────────────────── */

function navigate(page) {
  previousPage = currentPage;

  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(link => {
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
  if (page === "wishlist") renderWishlist();
  if (page === "profile")  renderProfile();

  updateWishlistBadge();
}

function toggleMobileMenu() {
  document.getElementById("mobile-menu").classList.toggle("active");
  document.getElementById("hamburger").classList.toggle("active");
}

function closeMobileMenu() {
  document.getElementById("mobile-menu").classList.remove("active");
  document.getElementById("hamburger").classList.remove("active");
}

/* ─────────────────────────────────────
   SEARCH
───────────────────────────────────── */

function handleSearch() {
  const q = document.getElementById("nav-search-input").value.trim();
  if (!q) return;
  activeFilters.search = q;
  navigate("explore");
  // applyFilters is called by renderExplore, so no double-call needed
}

function handleMobileSearch() {
  const q = document.getElementById("mobile-search-input").value.trim();
  if (!q) return;
  activeFilters.search = q;
  closeMobileMenu();
  navigate("explore");
}

document.addEventListener("DOMContentLoaded", () => {
  const navInput    = document.getElementById("nav-search-input");
  const mobileInput = document.getElementById("mobile-search-input");
  if (navInput)    navInput.addEventListener("keydown",    e => { if (e.key === "Enter") handleSearch(); });
  if (mobileInput) mobileInput.addEventListener("keydown", e => { if (e.key === "Enter") handleMobileSearch(); });

  // Description character counter
  const textarea = document.getElementById("f-description");
  if (textarea) {
    textarea.addEventListener("input", () => {
      const el = document.getElementById("desc-char");
      if (el) el.textContent = textarea.value.length + " / 500";
    });
  }
});

/* ─────────────────────────────────────
   WISHLIST HELPERS
───────────────────────────────────── */

function isWishlisted(id) { return wishlist.includes(id); }

function toggleWishlist(e, productId) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (isWishlisted(productId)) {
    wishlist = wishlist.filter(id => id !== productId);
    showToast("Removed from wishlist", "info");
  } else {
    wishlist.push(productId);
    showToast("Added to wishlist ❤️", "success");
  }
  saveWishlist();
  updateWishlistBadge();

  // Refresh current view
  if (currentPage === "home")     renderHome();
  if (currentPage === "explore")  applyFilters();
  if (currentPage === "wishlist") renderWishlist();
  if (currentPage === "product")  renderProductDetail(currentProduct);
}

function updateWishlistBadge() {
  const badge = document.getElementById("wishlist-badge");
  if (!badge) return;
  badge.textContent    = wishlist.length;
  badge.style.display  = wishlist.length > 0 ? "block" : "none";
}

/* ─────────────────────────────────────
   SAFE TEXT HELPER
   Prevents XSS when inserting user-entered strings into innerHTML
───────────────────────────────────── */
function esc(str) {
  const d = document.createElement("div");
  d.textContent = str || "";
  return d.innerHTML;
}

/* ─────────────────────────────────────
   IMAGE ERROR HANDLER
   Called by onerror on every product image
───────────────────────────────────── */
function imgFallback(el, category) {
  el.onerror = null; // prevent infinite loop
  el.src = CATEGORY_FALLBACKS[category] || CATEGORY_FALLBACKS["Other"];
}

/* ─────────────────────────────────────
   PRODUCT CARD BUILDER
───────────────────────────────────── */
function buildProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  // Single click handler on the card body, not duplicate on button
  card.addEventListener("click", (e) => {
    // Don't navigate if the user clicked the wishlist button
    if (e.target.closest(".product-wishlist-btn")) return;
    openProduct(product.id);
  });

  const discount = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const initials = (product.seller || "?")
    .split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  const wishlisted    = isWishlisted(product.id);
  const pickupDisplay = product.pickupLocation || "Campus";
  const safeTitle     = esc(product.title);
  const safeSeller    = esc(product.seller);
  const safePickup    = esc(pickupDisplay);

  card.innerHTML = `
    <div class="product-image-wrap">
      <img
        class="product-image"
        src="${esc(product.image)}"
        alt="${safeTitle}"
        loading="lazy"
        onerror="imgFallback(this,'${esc(product.category)}')"
      />
      <span class="product-condition-badge condition-${product.condition.replace(" ","-").toLowerCase()}">${esc(product.condition)}</span>
      <button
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
      <p class="product-category">${esc(product.category)}</p>
      <h3 class="product-title">${safeTitle}</h3>
      <div class="product-price-row">
        <span class="product-price">₹${product.price.toLocaleString("en-IN")}</span>
        ${product.originalPrice ? `<span class="product-original-price">₹${product.originalPrice.toLocaleString("en-IN")}</span>` : ""}
        ${discount ? `<span class="product-discount">${discount}% off</span>` : ""}
      </div>
      <div class="product-pickup-row">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>${safePickup}</span>
      </div>
      <div class="product-seller">
        <div class="seller-avatar" aria-hidden="true">${initials}</div>
        <div class="seller-info">
          <p class="seller-name">${safeSeller}</p>
          <p class="seller-college">LPU Student <span class="verified-badge" title="Demo verified student">✓</span></p>
        </div>
      </div>
      <div class="product-action">
        <button class="btn btn-primary" style="flex:1;" aria-label="View details for ${safeTitle}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          View Details
        </button>
      </div>
    </div>
  `;

  // Attach click on the button separately — avoids duplicate from card click
  card.querySelector(".product-action .btn").addEventListener("click", (e) => {
    e.stopPropagation();
    openProduct(product.id);
  });

  return card;
}

function renderProducts(container, productList) {
  container.innerHTML = "";
  if (!productList || productList.length === 0) return;
  productList.forEach(p => container.appendChild(buildProductCard(p)));
  safeCreateIcons();
}

/* ─────────────────────────────────────
   HOME PAGE
───────────────────────────────────── */

function renderHome() {
  renderCategoryGrid();
  renderFeaturedProducts();
  renderRecentProducts();
  safeCreateIcons();
}

function renderCategoryGrid() {
  const container = document.getElementById("home-categories");
  if (!container) return;
  container.innerHTML = "";
  CATEGORIES.forEach(cat => {
    const count = products.filter(p => p.category === cat.name).length;
    const card  = document.createElement("div");
    card.className = "category-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.onclick = () => filterCategory(cat.name);
    card.onkeydown = e => { if (e.key === "Enter") filterCategory(cat.name); };
    card.innerHTML = `
      <div class="category-icon"><i data-lucide="${cat.icon}"></i></div>
      <p class="category-name">${esc(cat.name)}</p>
      <p class="category-count">${count} item${count !== 1 ? "s" : ""}</p>
    `;
    container.appendChild(card);
  });
}

function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;
  renderProducts(container, products.filter(p => p.featured).slice(0, 4));
}

function renderRecentProducts() {
  const container = document.getElementById("recent-products");
  if (!container) return;
  const sorted = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  renderProducts(container, sorted);
}

/* ─────────────────────────────────────
   EXPLORE PAGE
───────────────────────────────────── */

function renderExplore() {
  renderCategoryFilterOptions();
  renderPickupFilterOptions();
  applyFilters();
}

function renderCategoryFilterOptions() {
  const container = document.getElementById("category-filter-options");
  if (!container) return;
  container.innerHTML = "";
  CATEGORIES.forEach(cat => {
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
  PICKUP_LOCATIONS.forEach(loc => {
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
  // Read all filter values from DOM
  activeFilters.categories = Array.from(
    document.querySelectorAll(".category-filter:checked")).map(cb => cb.value);
  activeFilters.conditions = Array.from(
    document.querySelectorAll(".condition-filter:checked")).map(cb => cb.value);
  activeFilters.pickupLocations = Array.from(
    document.querySelectorAll(".pickup-filter:checked")).map(cb => cb.value);

  const minEl = document.getElementById("price-min");
  const maxEl = document.getElementById("price-max");
  activeFilters.priceMin = minEl && minEl.value ? Number(minEl.value) : null;
  activeFilters.priceMax = maxEl && maxEl.value ? Number(maxEl.value) : null;

  const sortEl = document.getElementById("sort-select");
  activeFilters.sort = sortEl ? sortEl.value : "newest";

  // Filter
  let filtered = [...products];

  if (activeFilters.search) {
    const q = activeFilters.search.toLowerCase();
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      p.seller.toLowerCase().includes(q)
    );
  }
  if (activeFilters.categories.length > 0)
    filtered = filtered.filter(p => activeFilters.categories.includes(p.category));
  if (activeFilters.conditions.length > 0)
    filtered = filtered.filter(p => activeFilters.conditions.includes(p.condition));
  if (activeFilters.pickupLocations.length > 0)
    filtered = filtered.filter(p => activeFilters.pickupLocations.includes(p.pickupLocation));
  if (activeFilters.priceMin !== null)
    filtered = filtered.filter(p => p.price >= activeFilters.priceMin);
  if (activeFilters.priceMax !== null)
    filtered = filtered.filter(p => p.price <= activeFilters.priceMax);

  // Sort
  const condOrder = { New: 0, "Like New": 1, Good: 2, Used: 3 };
  if      (activeFilters.sort === "price-asc")  filtered.sort((a, b) => a.price - b.price);
  else if (activeFilters.sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  else if (activeFilters.sort === "condition")  filtered.sort((a, b) => (condOrder[a.condition] ?? 4) - (condOrder[b.condition] ?? 4));
  else                                          filtered.sort((a, b) => b.createdAt - a.createdAt);

  // Update header text
  const titleEl = document.getElementById("explore-title");
  const countEl = document.getElementById("explore-count");
  if (titleEl) {
    if      (activeFilters.search)              titleEl.textContent = `Results for "${activeFilters.search}"`;
    else if (activeFilters.categories.length === 1) titleEl.textContent = activeFilters.categories[0];
    else                                        titleEl.textContent = "All Products";
  }
  if (countEl) countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`;

  renderActiveFilterChips();

  const grid       = document.getElementById("explore-products");
  const emptyState = document.getElementById("explore-empty");
  if (filtered.length === 0) {
    if (grid)       grid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
  } else {
    if (emptyState) emptyState.classList.add("hidden");
    if (grid)       renderProducts(grid, filtered);
  }
}

function renderActiveFilterChips() {
  const container = document.getElementById("active-filters");
  if (!container) return;
  container.innerHTML = "";

  const addChip = (label, onRemove) => {
    const chip = document.createElement("div");
    chip.className = "filter-chip";
    // Build chip using DOM — not raw innerHTML to avoid injection
    const span = document.createElement("span");
    span.textContent = label;
    const btn  = document.createElement("button");
    btn.setAttribute("aria-label", "Remove filter: " + label);
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    btn.onclick = onRemove;
    chip.appendChild(span);
    chip.appendChild(btn);
    container.appendChild(chip);
  };

  if (activeFilters.search)
    addChip(`Search: "${activeFilters.search}"`, () => {
      activeFilters.search = "";
      const ni = document.getElementById("nav-search-input");
      const mi = document.getElementById("mobile-search-input");
      if (ni) ni.value = "";
      if (mi) mi.value = "";
      applyFilters();
    });

  activeFilters.categories.forEach(cat =>
    addChip(cat, () => {
      document.querySelectorAll(`.category-filter[value="${cat}"]`).forEach(cb => cb.checked = false);
      applyFilters();
    }));

  activeFilters.conditions.forEach(cond =>
    addChip(cond, () => {
      document.querySelectorAll(`.condition-filter[value="${cond}"]`).forEach(cb => cb.checked = false);
      applyFilters();
    }));

  activeFilters.pickupLocations.forEach(loc =>
    addChip(loc, () => {
      document.querySelectorAll(`.pickup-filter[value="${loc}"]`).forEach(cb => cb.checked = false);
      applyFilters();
    }));

  if (activeFilters.priceMin !== null || activeFilters.priceMax !== null) {
    const label = (activeFilters.priceMin !== null && activeFilters.priceMax !== null)
      ? `₹${activeFilters.priceMin}–₹${activeFilters.priceMax}`
      : activeFilters.priceMin !== null
        ? `Min ₹${activeFilters.priceMin}`
        : `Max ₹${activeFilters.priceMax}`;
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
  activeFilters = { categories: [], conditions: [], pickupLocations: [], priceMin: null, priceMax: null, sort: "newest", search: "" };
  document.querySelectorAll(".category-filter,.condition-filter,.pickup-filter").forEach(cb => cb.checked = false);
  const mn = document.getElementById("price-min");   if (mn) mn.value = "";
  const mx = document.getElementById("price-max");   if (mx) mx.value = "";
  const ss = document.getElementById("sort-select"); if (ss) ss.value = "newest";
  const ni = document.getElementById("nav-search-input");    if (ni) ni.value = "";
  const mi = document.getElementById("mobile-search-input"); if (mi) mi.value = "";
  applyFilters();
}

function filterCategory(categoryName) {
  clearFilters();
  activeFilters.categories = [categoryName];
  navigate("explore");
  setTimeout(() => {
    document.querySelectorAll(`.category-filter[value="${categoryName}"]`).forEach(cb => cb.checked = true);
    applyFilters();
  }, 60);
}

function toggleFilterSidebar() {
  document.getElementById("filter-sidebar").classList.toggle("active");
}

/* ─────────────────────────────────────
   PRODUCT DETAIL
───────────────────────────────────── */

function openProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) { showToast("Product not found.", "error"); return; }
  currentProduct = product;
  navigate("product");
  renderProductDetail(product);
}

function goBack() {
  // Go to explore if previous page was explore or product, else home
  const dest = (previousPage === "explore" || previousPage === "product") ? "explore" : "home";
  navigate(dest);
}

function renderProductDetail(product) {
  const container = document.getElementById("product-detail-content");
  if (!container || !product) return;

  const discount = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const initials  = (product.seller || "?").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const wishlisted = isWishlisted(product.id);
  const pickup     = product.pickupLocation || "Campus";

  // Count how many listings this seller has in the full products list
  const sellerListingCount = products.filter(p => p.seller === product.seller).length;

  // Build using DOM so user-entered data is never raw-injected
  container.innerHTML = "";

  const backBtn = document.createElement("button");
  backBtn.className = "back-btn";
  backBtn.setAttribute("aria-label", "Go back");
  backBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg> Back to listings`;
  backBtn.onclick = goBack;
  container.appendChild(backBtn);

  const grid = document.createElement("div");
  grid.className = "product-detail-grid";

  // ── Left: image
  const imageWrap = document.createElement("div");
  imageWrap.className = "product-detail-image-wrap";
  const img = document.createElement("img");
  img.className = "product-detail-image";
  img.src     = product.image || CATEGORY_FALLBACKS[product.category] || CATEGORY_FALLBACKS["Other"];
  img.alt     = product.title;
  img.onerror = function() { imgFallback(this, product.category); };
  imageWrap.appendChild(img);

  // ── Right: info
  const info = document.createElement("div");
  info.className = "product-detail-info";
  info.innerHTML = `
    <p class="product-detail-category">${esc(product.category)}</p>
    <h1 class="product-detail-title">${esc(product.title)}</h1>

    <div class="product-detail-price-row">
      <span class="product-detail-price">₹${product.price.toLocaleString("en-IN")}</span>
      ${product.originalPrice ? `<span class="product-detail-original-price">₹${product.originalPrice.toLocaleString("en-IN")}</span>` : ""}
      ${discount ? `<span class="product-detail-discount">${discount}% off</span>` : ""}
    </div>

    <div class="product-detail-meta">
      <div class="product-detail-condition">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        Condition: <strong>${esc(product.condition)}</strong>
      </div>
      <div class="product-detail-pickup">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        Pickup: <strong>${esc(pickup)}</strong>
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
        <div class="seller-detail-info">
          <div class="seller-detail-name-row">
            <p class="seller-detail-name">${esc(product.seller)}</p>
            <span class="demo-verified-badge">Demo Verified Student</span>
          </div>
          <p class="seller-detail-college">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            LPU, Phagwara
          </p>
          <p class="seller-listing-count">${sellerListingCount} listing${sellerListingCount !== 1 ? "s" : ""} on CampusKart</p>
        </div>
      </div>
    </div>
  `;

  // Action buttons
  const actions = document.createElement("div");
  actions.className = "product-detail-actions";

  const contactBtn = document.createElement("button");
  contactBtn.className = "btn btn-primary btn-large";
  contactBtn.style.flex = "2";
  contactBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> Contact Seller`;
  contactBtn.onclick = () => openContactModal(product.id);

  const wishBtn = document.createElement("button");
  wishBtn.className = `btn ${wishlisted ? "btn-outline" : "btn-ghost"} btn-large`;
  wishBtn.id    = "detail-wishlist-btn";
  wishBtn.style.flex = "1";
  wishBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="${wishlisted ? "var(--danger)" : "none"}" stroke="${wishlisted ? "var(--danger)" : "currentColor"}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> ${wishlisted ? "Saved" : "Save"}`;
  wishBtn.onclick = () => toggleWishlistFromDetail(product.id);

  const reportBtn = document.createElement("button");
  reportBtn.className = "btn btn-ghost btn-large";
  reportBtn.title = "Report this listing";
  reportBtn.setAttribute("aria-label", "Report listing");
  reportBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`;
  reportBtn.onclick = () => openReportModal(product.id);

  actions.appendChild(contactBtn);
  actions.appendChild(wishBtn);
  actions.appendChild(reportBtn);
  info.appendChild(actions);

  grid.appendChild(imageWrap);
  grid.appendChild(info);
  container.appendChild(grid);
}

function toggleWishlistFromDetail(productId) {
  toggleWishlist(null, productId);
}

/* ─────────────────────────────────────
   CONTACT MODAL
───────────────────────────────────── */

function openContactModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const initials = (product.seller || "?").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const firstName = product.seller.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");

  const body = document.getElementById("contact-modal-body");
  body.innerHTML = `
    <div class="contact-seller-info">
      <div class="contact-seller-avatar">${esc(initials)}</div>
      <div class="contact-seller-details">
        <h4>${esc(product.seller)}</h4>
        <p>LPU Student · <span class="demo-verified-badge" style="font-size:0.75rem;">Demo Verified</span></p>
        <p style="font-size:0.8125rem;margin-top:0.25rem;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:3px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          Pickup: ${esc(product.pickupLocation || "Campus")}
        </p>
      </div>
    </div>

    <div class="demo-notice">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      Demo marketplace — no real contact details are shared.
    </div>

    <div class="contact-options">
      <div class="contact-option" onclick="demoContact('whatsapp')">
        <div class="contact-option-left">
          <div class="contact-option-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="contact-option-text">
            <h5>WhatsApp</h5>
            <p>+91 98765 XXXXX (Demo)</p>
          </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
      <div class="contact-option" onclick="demoContact('call')">
        <div class="contact-option-left">
          <div class="contact-option-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.06 6.06l1-1.08a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16.92z"/></svg>
          </div>
          <div class="contact-option-text">
            <h5>Phone Call</h5>
            <p>Tap to reveal number (Demo)</p>
          </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
      <div class="contact-option" onclick="demoContact('email')">
        <div class="contact-option-left">
          <div class="contact-option-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <div class="contact-option-text">
            <h5>Email</h5>
            <p>${esc(firstName)}@lpu.in (Demo)</p>
          </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
    </div>
  `;

  document.getElementById("contact-modal").classList.remove("hidden");
}

function demoContact(method) {
  closeModal("contact-modal");
  const messages = {
    whatsapp: "Opening WhatsApp… (Demo – no real number shared)",
    call:     "Revealing phone number… (Demo mode active)",
    email:    "Opening email client… (Demo – no real address shared)",
  };
  showToast(messages[method] || "Demo action", "info");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("hidden");
}

/* ─────────────────────────────────────
   REPORT LISTING MODAL
───────────────────────────────────── */

function openReportModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  // Populate select & form then show
  const modalBody = document.getElementById("report-modal-body");
  modalBody.innerHTML = `
    <div class="demo-notice">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      This is a demo report system. Reports are saved locally and not sent to any moderation team.
    </div>
    <div class="form-group" style="margin-top:1rem;">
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
      <button class="btn btn-primary btn-full" onclick="submitReport('${esc(productId)}')">Submit Report</button>
      <button class="btn btn-ghost" onclick="closeModal('report-modal')" style="flex:1;">Cancel</button>
    </div>
  `;

  document.getElementById("report-modal").classList.remove("hidden");
  // Update modal title to show the product name
  const titleEl = document.getElementById("report-modal-title");
  if (titleEl) titleEl.textContent = `Report: ${product.title.length > 40 ? product.title.slice(0, 40) + "…" : product.title}`;
}

async function submitReport(productId) {
  const reason  = document.getElementById("report-reason");
  const details = document.getElementById("report-details");

  if (!reason || !reason.value) {
    showToast("Please select a reason for the report.", "error");
    return;
  }

  try {
    if (window.API && !window.APP_CONFIG.DEMO_MODE) {
      // Real API
      const result = await window.API.submitReport({
        listingId:   productId,
        reason:      reason.value,
        description: details ? details.value.trim() : "",
      });
      if (!result.ok) throw new Error(result.error || "Report submission failed.");
    } else {
      // Demo mode — save to localStorage
      const report = {
        id:        `r_${Date.now()}`,
        productId,
        reason:    reason.value,
        details:   (details ? details.value : "").trim(),
        createdAt: Date.now(),
      };
      reports.push(report);
      saveReports();
    }

    closeModal("report-modal");
    showToast("Report submitted (saved locally — demo only).", "success");
  } catch (err) {
    showToast(err.message || "Failed to submit report. Please try again.", "error");
  }
}

/* ─────────────────────────────────────
   SELL PAGE
───────────────────────────────────── */

function previewImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Validate type
  if (!file.type.startsWith("image/")) {
    showToast("Please upload an image file (JPG, PNG, WEBP).", "error");
    event.target.value = "";
    return;
  }

  // Validate size — 5 MB limit
  if (file.size > 5 * 1024 * 1024) {
    showToast("Image must be smaller than 5 MB.", "error");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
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

  const title          = document.getElementById("f-title").value.trim();
  const category       = document.getElementById("f-category").value;
  const condition      = document.getElementById("f-condition").value;
  const price          = Number(document.getElementById("f-price").value);
  const originalPrice  = document.getElementById("f-original-price").value;
  const description    = document.getElementById("f-description").value.trim();
  const seller         = document.getElementById("f-seller").value.trim();
  const pickupLocation = document.getElementById("f-pickup").value;
  const imagePreview   = document.getElementById("image-preview");
  const fileInput      = document.getElementById("f-image");

  // Prevent double-submit
  const submitBtn = document.querySelector("#sell-form button[type='submit']");
  if (submitBtn && submitBtn.disabled) return;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Publishing…";
  }

  // Validation
  if (!title || !category || !condition || !price || !description || !seller || !pickupLocation) {
    showToast("Please fill in all required fields.", "error");
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = '<i data-lucide="upload"></i> Publish Listing'; }
    return;
  }
  if (price <= 0) {
    showToast("Please enter a valid price.", "error");
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = '<i data-lucide="upload"></i> Publish Listing'; }
    return;
  }
  if (originalPrice && Number(originalPrice) <= price) {
    showToast("Original price should be higher than the selling price.", "error");
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = '<i data-lucide="upload"></i> Publish Listing'; }
    return;
  }

  try {
    let imageKeys = [];
    let imageUrl  = CATEGORY_FALLBACKS[category] || CATEGORY_FALLBACKS["Other"];

    // ── Image upload ────────────────────────────────────────────
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (file && window.API && !window.APP_CONFIG.DEMO_MODE) {
      // Real mode: get presigned URL and upload to S3
      showToast("Uploading image…", "info", 8000);
      const urlResult = await window.API.getUploadUrl({
        fileName:      file.name,
        contentType:   file.type,
        fileSizeBytes: file.size,
      });
      if (!urlResult.ok) throw new Error(urlResult.error || "Failed to get upload URL.");
      const { uploadUrl, objectKey } = urlResult.data;
      const uploadResult = await window.API.uploadFileToS3(uploadUrl, file);
      if (!uploadResult.ok) throw new Error(uploadResult.error || "Image upload failed.");
      imageKeys = [objectKey];
      imageUrl  = ""; // will be loaded via presigned GET URL
    } else if (imagePreview && !imagePreview.classList.contains("hidden") && imagePreview.src) {
      // Demo mode: store base64 data URI
      imageUrl = imagePreview.src;
    }

    // ── Build listing payload ───────────────────────────────────
    const listingPayload = {
      title,
      category,
      condition,
      price,
      originalPrice:  originalPrice ? Number(originalPrice) : null,
      description,
      pickupLocation,
      imageKeys,
    };

    if (window.API && !window.APP_CONFIG.DEMO_MODE) {
      // ── Real API path ─────────────────────────────────────────
      const result = await window.API.createProduct(listingPayload);
      if (!result.ok) throw new Error(result.error || "Failed to create listing.");

      // Update the local products array with the returned listing
      const created = result.data;
      userListings.unshift({ ...created, seller, image: imageUrl });
      products = [...userListings, ...SAMPLE_PRODUCTS];
      window._ckProducts = products;
    } else {
      // ── Demo / localStorage path ──────────────────────────────
      const newProduct = {
        id:            `user_${Date.now()}`,
        title,
        category,
        price,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        condition,
        description,
        seller,
        college:       LPU_NAME,
        pickupLocation,
        image:         imageUrl,
        featured:      false,
        createdAt:     Date.now(),
      };
      userListings.unshift(newProduct);
      saveListings();
      products = [...userListings, ...SAMPLE_PRODUCTS];
      window._ckProducts = products;
    }

    // ── Reset form ────────────────────────────────────────────
    document.getElementById("sell-form").reset();
    clearImage();
    const descChar = document.getElementById("desc-char");
    if (descChar) descChar.textContent = "0 / 500";

    showToast("🎉 Your listing is live! Redirecting to marketplace…", "success");
    setTimeout(() => navigate("explore"), 2000);
  } catch (err) {
    showToast(err.message || "Failed to publish listing. Please try again.", "error");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i data-lucide="upload"></i> Publish Listing';
      safeCreateIcons();
    }
  }
}

/* ─────────────────────────────────────
   AI ASSISTANT  (rule-based simulation)
───────────────────────────────────── */

function runAiAssistant() {
  const productName  = document.getElementById("ai-product").value.trim();
  const condition    = document.getElementById("ai-condition").value;
  const originalPrice = Number(document.getElementById("ai-original").value);

  if (!productName || !condition || !originalPrice || originalPrice <= 0) {
    showToast("Please fill in all fields to generate a suggestion.", "info");
    return;
  }

  const conditionMultipliers = { New: 0.9, "Like New": 0.7, Good: 0.5, Used: 0.35 };
  const multiplier    = conditionMultipliers[condition] || 0.5;
  const suggestedPrice = Math.round((originalPrice * multiplier) / 10) * 10;
  const discountPct    = Math.round(((originalPrice - suggestedPrice) / originalPrice) * 100);

  const conditionDescriptions = {
    New:       "Brand new, unused condition. Original packaging may or may not be present.",
    "Like New": "In excellent condition with minimal use. No visible scratches or damage. Functions perfectly.",
    Good:      "Well-maintained with normal signs of use. All features and functions work as expected.",
    Used:      "Shows visible signs of use but remains fully functional. Great value for budget-conscious buyers.",
  };

  const generatedDescription = `${productName} in ${condition.toLowerCase()} condition. ${conditionDescriptions[condition]} Originally priced at ₹${originalPrice.toLocaleString("en-IN")}. Great deal for LPU students looking to save money.`;

  document.getElementById("ai-suggested-price").textContent = `₹${suggestedPrice.toLocaleString("en-IN")}`;
  document.getElementById("ai-discount-pct").textContent    = `${discountPct}% below original price`;
  document.getElementById("ai-description-text").textContent = generatedDescription;
  document.getElementById("ai-result").classList.remove("hidden");

  window._aiSuggestion = { price: suggestedPrice, description: generatedDescription };
  showToast("Suggestion generated!", "success");
}

function useAiSuggestion() {
  if (!window._aiSuggestion) return;
  const { price, description } = window._aiSuggestion;
  const productName = document.getElementById("ai-product").value.trim();
  const condition   = document.getElementById("ai-condition").value;
  const original    = document.getElementById("ai-original").value;

  const fTitle  = document.getElementById("f-title");
  const fPrice  = document.getElementById("f-price");
  const fOrig   = document.getElementById("f-original-price");
  const fCond   = document.getElementById("f-condition");
  const fDesc   = document.getElementById("f-description");
  const descChar = document.getElementById("desc-char");

  if (productName && fTitle)  fTitle.value = productName;
  if (price && fPrice)        fPrice.value = price;
  if (original && fOrig)      fOrig.value  = original;
  if (condition && fCond)     fCond.value  = condition;
  if (description && fDesc)   fDesc.value  = description;
  if (descChar)                descChar.textContent = `${(description || "").length} / 500`;

  showToast("Suggestion copied to listing form ✅", "success");
  navigate("sell");
}

/* ─────────────────────────────────────
   WISHLIST PAGE
───────────────────────────────────── */

function renderWishlist() {
  const grid       = document.getElementById("wishlist-products");
  const emptyState = document.getElementById("wishlist-empty");
  const countText  = document.getElementById("wishlist-count-text");

  const saved = products.filter(p => wishlist.includes(p.id));

  if (countText) countText.textContent = saved.length > 0
    ? `${saved.length} saved item${saved.length > 1 ? "s" : ""}`
    : "Your saved items";

  if (saved.length === 0) {
    if (grid)       grid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
  } else {
    if (emptyState) emptyState.classList.add("hidden");
    if (grid)       renderProducts(grid, saved);
  }
}

/* ─────────────────────────────────────
   PROFILE PAGE
───────────────────────────────────── */

function renderProfile() {
  const profile = loadProfile();

  const nameEl     = document.getElementById("profile-name");
  const collegeEl  = document.getElementById("profile-college");
  const initialsEl = document.getElementById("profile-avatar-initials");
  const editName   = document.getElementById("edit-name");
  const editEmail  = document.getElementById("profile-email-display");

  if (nameEl)     nameEl.textContent = profile.name;
  if (collegeEl)  collegeEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:4px;"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg> LPU, Phagwara`;
  if (initialsEl) initialsEl.textContent = profile.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  if (editName)   editName.value = profile.name;
  if (editEmail)  editEmail.value = profile.name.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") + "@lpu.in";

  const statListed   = document.getElementById("stat-listed");
  const statWishlist = document.getElementById("stat-wishlist");
  if (statListed)   statListed.textContent   = userListings.length;
  if (statWishlist) statWishlist.textContent = wishlist.length;

  const grid       = document.getElementById("profile-listings");
  const emptyState = document.getElementById("profile-listings-empty");

  if (userListings.length === 0) {
    if (grid)       grid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
  } else {
    if (emptyState) emptyState.classList.add("hidden");
    if (grid)       renderProducts(grid, userListings);
  }

  safeCreateIcons();
}

async function saveProfile() {
  const name = document.getElementById("edit-name").value.trim();
  if (!name) { showToast("Name cannot be empty.", "error"); return; }

  try {
    if (window.API && !window.APP_CONFIG.DEMO_MODE) {
      const result = await window.API.updateMyProfile({ name });
      if (!result.ok) throw new Error(result.error || "Profile update failed.");
      if (window.AUTH) await window.AUTH.updateUserAttributes({ name });
    } else {
      saveProfileData({ name, college: LPU_NAME });
    }
    renderProfile();
    showToast("Profile updated ✅", "success");
  } catch (err) {
    showToast(err.message || "Could not save profile. Please try again.", "error");
  }
}

/* ─────────────────────────────────────
   TOAST
───────────────────────────────────── */

function showToast(message, type = "info", duration = 3500) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const iconSvgs = {
    success: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  // Use textContent for the message to avoid XSS
  const iconSpan = document.createElement("span");
  iconSpan.className = "toast-icon";
  iconSpan.innerHTML = iconSvgs[type] || iconSvgs.info;

  const msgSpan = document.createElement("span");
  msgSpan.className = "toast-message";
  msgSpan.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(msgSpan);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-out");
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ─────────────────────────────────────
   BROWSER BACK SUPPORT
───────────────────────────────────── */

window.addEventListener("popstate", () => {
  if (currentPage === "product") goBack();
});

/* ─────────────────────────────────────
   INIT
───────────────────────────────────── */

(async function init() {
  // ── 1. Show demo banner if backend is not configured ────────
  if (window.UI) window.UI.injectDemoBanner();

  // ── 2. Load localStorage data (always, as the demo/offline baseline)
  loadFromStorage();

  // Keep a global reference so api.js can reach the in-memory products
  window._ckProducts = products;

  // ── 3. Try to restore an existing Cognito/demo session ──────
  if (window.AUTH) {
    const user = await window.AUTH.restoreSession();
    if (window.UI) window.UI.updateNavbarAuthState(user);

    // Listen for future login/logout events
    window.AUTH.onAuthChange((user) => {
      if (window.UI) window.UI.updateNavbarAuthState(user);
      // Re-render profile page if it is currently visible
      if (currentPage === "profile") renderProfile();
    });
  }

  // ── 4. Load wishlist from API (falls back to localStorage in demo mode) ──
  if (window.API) {
    try {
      const result = await window.API.getWishlist();
      if (result.ok && result.data && result.data.items) {
        // For demo mode result.data.items is already an array of IDs
        // For real API it would be an array of listing objects — extract IDs
        const incoming = result.data.items;
        if (incoming.length > 0) {
          if (typeof incoming[0] === "string") {
            wishlist = incoming;
          } else {
            wishlist = incoming.map(item => item.listingId || item.id).filter(Boolean);
          }
          saveWishlist();
        }
      }
    } catch {}
  }

  // ── 5. Render home page ──────────────────────────────────────
  renderHome();
  updateWishlistBadge();
  safeCreateIcons();
})();
