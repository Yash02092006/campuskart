/**
 * CampusKart — API Service Module  (js/api.js)
 * ==============================================
 * All communication with the AWS backend goes through
 * this module.  script.js calls these functions instead
 * of touching localStorage directly.
 *
 * When DEMO_MODE is true in config.js, every function
 * falls back to the original localStorage behaviour so
 * the prototype still works without a deployed backend.
 *
 * Response shape (all functions return this):
 * {
 *   ok:    boolean,
 *   data:  any,       // present on success
 *   error: string,    // present on failure
 * }
 */

/* ─────────────────────────────────────────────────────
   INTERNAL FETCH HELPER
───────────────────────────────────────────────────── */

/**
 * Make an authenticated HTTP request to the API.
 * Automatically attaches the Cognito ID token and
 * handles common error patterns.
 *
 * @param {string} path       - e.g. "/products"
 * @param {object} [options]  - fetch options (method, body, etc.)
 * @returns {Promise<{ok, data?, error?}>}
 */
async function _apiFetch(path, options = {}) {
  const baseUrl = window.APP_CONFIG.API_BASE_URL;

  // Build headers
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Attach auth token if signed in
  const token = window.AUTH && window.AUTH.getIdToken();
  if (token && token !== "demo-token") {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Build request
  const url = baseUrl + path;
  const fetchOptions = {
    method:  options.method  || "GET",
    headers,
  };
  if (options.body) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, fetchOptions);

    // Parse JSON body
    let data;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      // Handle token expiry
      if (response.status === 401) {
        // Session expired — sign out and prompt re-login
        if (window.AUTH) window.AUTH.signOut();
        _showAuthExpiredToast();
        return { ok: false, error: "Session expired. Please sign in again." };
      }
      const errorMessage = (data && data.message) || `Request failed (${response.status})`;
      return { ok: false, error: errorMessage };
    }

    return { ok: true, data };
  } catch (networkErr) {
    console.error("CampusKart API error:", networkErr);
    return { ok: false, error: "Network error. Please check your connection." };
  }
}

function _showAuthExpiredToast() {
  if (typeof showToast === "function") {
    showToast("Session expired. Please sign in again.", "error");
  }
}

/* ─────────────────────────────────────────────────────
   DEMO-MODE LOCALSTORAGE HELPERS
   (mirror the existing lsGet / lsSet logic from script.js)
───────────────────────────────────────────────────── */

function _lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function _lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

/* ─────────────────────────────────────────────────────
   PRODUCTS API
───────────────────────────────────────────────────── */

/**
 * Fetch a list of products from the backend (or localStorage in demo mode).
 *
 * Supported filters (all optional):
 *   category, condition, pickupLocation,
 *   minPrice, maxPrice, search,
 *   sort ("newest"|"price-asc"|"price-desc"|"condition"),
 *   page (1-based), pageSize
 */
async function getProducts(filters = {}) {
  if (window.APP_CONFIG.DEMO_MODE) {
    // Return from in-memory products array (maintained by script.js)
    return { ok: true, data: { items: window._ckProducts || [], total: (window._ckProducts || []).length } };
  }

  // Build query string
  const params = new URLSearchParams();
  if (filters.category)       params.set("category",       filters.category);
  if (filters.condition)      params.set("condition",       filters.condition);
  if (filters.pickupLocation) params.set("pickupLocation",  filters.pickupLocation);
  if (filters.minPrice != null) params.set("minPrice",      filters.minPrice);
  if (filters.maxPrice != null) params.set("maxPrice",      filters.maxPrice);
  if (filters.search)         params.set("search",          filters.search);
  if (filters.sort)           params.set("sort",            filters.sort);
  if (filters.page)           params.set("page",            filters.page);
  if (filters.pageSize)       params.set("pageSize",        filters.pageSize);
  if (filters.lastKey)        params.set("lastKey",         filters.lastKey);

  const qs = params.toString();
  return _apiFetch("/products" + (qs ? "?" + qs : ""));
}

/**
 * Fetch a single product by ID.
 */
async function getProduct(listingId) {
  if (window.APP_CONFIG.DEMO_MODE) {
    const product = (window._ckProducts || []).find(p => p.id === listingId || p.listingId === listingId);
    if (!product) return { ok: false, error: "Product not found." };
    return { ok: true, data: product };
  }
  return _apiFetch(`/products/${encodeURIComponent(listingId)}`);
}

/**
 * Create a new listing (requires authentication).
 * @param {object} listingData  - { title, category, price, condition, description,
 *                                  pickupLocation, originalPrice, imageKeys }
 */
async function createProduct(listingData) {
  if (window.APP_CONFIG.DEMO_MODE) {
    // Delegate to the existing submitListing logic in script.js
    return { ok: true, data: listingData, demo: true };
  }
  return _apiFetch("/products", { method: "POST", body: listingData });
}

/**
 * Update an existing listing.
 */
async function updateProduct(listingId, updates) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return { ok: true, data: updates, demo: true };
  }
  return _apiFetch(`/products/${encodeURIComponent(listingId)}`, {
    method: "PUT",
    body:   updates,
  });
}

/**
 * Delete (soft-delete) a listing.
 */
async function deleteProduct(listingId) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return { ok: true, demo: true };
  }
  return _apiFetch(`/products/${encodeURIComponent(listingId)}`, { method: "DELETE" });
}

/**
 * Update listing status: ACTIVE → RESERVED | SOLD
 */
async function updateProductStatus(listingId, status) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return { ok: true, data: { status }, demo: true };
  }
  return _apiFetch(`/products/${encodeURIComponent(listingId)}/status`, {
    method: "PATCH",
    body:   { status },
  });
}

/* ─────────────────────────────────────────────────────
   IMAGE UPLOAD  (presigned URL flow)
───────────────────────────────────────────────────── */

/**
 * Step 1: Request a presigned upload URL from the backend.
 * @param {object} opts  { fileName, contentType, fileSizeBytes }
 * @returns {Promise<{ok, data: { uploadUrl, objectKey }}>}
 */
async function getUploadUrl({ fileName, contentType, fileSizeBytes }) {
  if (window.APP_CONFIG.DEMO_MODE) {
    // In demo mode there is no S3; just return a fake key
    return {
      ok:   true,
      data: { uploadUrl: null, objectKey: "demo/" + Date.now() + "-" + fileName, demo: true },
    };
  }
  return _apiFetch("/uploads/presigned", {
    method: "POST",
    body:   { fileName, contentType, fileSizeBytes },
  });
}

/**
 * Step 2: Upload the file directly to S3 using the presigned URL.
 * This call goes to S3, NOT to our API Gateway.
 *
 * @param {string} presignedUrl  - the URL returned by getUploadUrl
 * @param {File}   file          - the browser File object
 */
async function uploadFileToS3(presignedUrl, file) {
  try {
    const response = await fetch(presignedUrl, {
      method:  "PUT",
      body:    file,
      headers: { "Content-Type": file.type },
    });
    if (!response.ok) {
      return { ok: false, error: `S3 upload failed (${response.status})` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Network error during image upload." };
  }
}

/* ─────────────────────────────────────────────────────
   WISHLIST API
───────────────────────────────────────────────────── */

/**
 * Fetch the current user's wishlist.
 */
async function getWishlist() {
  if (window.APP_CONFIG.DEMO_MODE) {
    const ids = _lsGet("campuskart_wishlist", []);
    return { ok: true, data: { items: ids } };
  }
  return _apiFetch("/wishlist");
}

/**
 * Add a listing to the wishlist.
 */
async function addToWishlist(listingId) {
  if (window.APP_CONFIG.DEMO_MODE) {
    const ids = _lsGet("campuskart_wishlist", []);
    if (!ids.includes(listingId)) {
      ids.push(listingId);
      _lsSet("campuskart_wishlist", ids);
    }
    return { ok: true, demo: true };
  }
  return _apiFetch(`/wishlist/${encodeURIComponent(listingId)}`, { method: "POST" });
}

/**
 * Remove a listing from the wishlist.
 */
async function removeFromWishlist(listingId) {
  if (window.APP_CONFIG.DEMO_MODE) {
    const ids = _lsGet("campuskart_wishlist", []).filter(id => id !== listingId);
    _lsSet("campuskart_wishlist", ids);
    return { ok: true, demo: true };
  }
  return _apiFetch(`/wishlist/${encodeURIComponent(listingId)}`, { method: "DELETE" });
}

/* ─────────────────────────────────────────────────────
   REPORTS API
───────────────────────────────────────────────────── */

/**
 * Submit a report against a listing.
 * @param {object} reportData  { listingId, reason, description }
 */
async function submitReport(reportData) {
  if (window.APP_CONFIG.DEMO_MODE) {
    const reports = _lsGet("campuskart_reports", []);
    reports.push({ ...reportData, id: "r_" + Date.now(), createdAt: Date.now() });
    _lsSet("campuskart_reports", reports);
    return { ok: true, demo: true };
  }
  return _apiFetch("/reports", { method: "POST", body: reportData });
}

/* ─────────────────────────────────────────────────────
   USER PROFILE API
───────────────────────────────────────────────────── */

/**
 * Fetch the current authenticated user's profile from the backend.
 */
async function getMyProfile() {
  if (window.APP_CONFIG.DEMO_MODE) {
    const stored = _lsGet("campuskart_profile", null);
    return {
      ok:   true,
      data: {
        userId:    "demo-user",
        name:      stored ? stored.name : "Demo Student",
        email:     "demo@lpu.in",
        college:   window.APP_CONFIG.UNIVERSITY,
        createdAt: new Date("2026-01-01").toISOString(),
      },
    };
  }
  return _apiFetch("/users/me");
}

/**
 * Update the current user's profile.
 * @param {object} updates  { name }
 */
async function updateMyProfile(updates) {
  if (window.APP_CONFIG.DEMO_MODE) {
    _lsSet("campuskart_profile", {
      name:    updates.name,
      college: window.APP_CONFIG.UNIVERSITY,
    });
    return { ok: true, demo: true };
  }
  return _apiFetch("/users/me", { method: "PUT", body: updates });
}

/**
 * Fetch a seller's public profile.
 */
async function getPublicProfile(userId) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return { ok: true, data: { userId, name: "LPU Student", college: window.APP_CONFIG.UNIVERSITY } };
  }
  return _apiFetch(`/users/${encodeURIComponent(userId)}/public`);
}

/* ─────────────────────────────────────────────────────
   AI ASSISTANT API
───────────────────────────────────────────────────── */

/**
 * Request an AI-generated product description.
 * Falls back to the existing rule-based logic if disabled.
 */
async function generateDescription({ title, category, condition }) {
  if (window.APP_CONFIG.DEMO_MODE || !window.APP_CONFIG.BEDROCK_ENABLED) {
    return { ok: false, error: "AI backend not configured. Using local rule-based fallback." };
  }
  return _apiFetch("/ai/generate-description", {
    method: "POST",
    body:   { title, category, condition },
  });
}

/**
 * Request a resale price suggestion.
 */
async function suggestPrice({ title, category, condition, originalPrice }) {
  if (window.APP_CONFIG.DEMO_MODE || !window.APP_CONFIG.BEDROCK_ENABLED) {
    return { ok: false, error: "AI backend not configured. Using local rule-based fallback." };
  }
  return _apiFetch("/ai/suggest-price", {
    method: "POST",
    body:   { title, category, condition, originalPrice },
  });
}

/* ─────────────────────────────────────────────────────
   PUBLIC API
───────────────────────────────────────────────────── */

window.API = {
  // Products
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,

  // Images
  getUploadUrl,
  uploadFileToS3,

  // Wishlist
  getWishlist,
  addToWishlist,
  removeFromWishlist,

  // Reports
  submitReport,

  // Profile
  getMyProfile,
  updateMyProfile,
  getPublicProfile,

  // AI
  generateDescription,
  suggestPrice,
};
