/**
 * CampusKart — UI Helpers  (js/ui.js)
 * =====================================
 * Authentication modal, loading states, demo-mode banner,
 * and UI helper functions used by both the auth flow and
 * the main script.js.
 *
 * Depends on: config.js, auth.js (must be loaded first)
 */

/* ─────────────────────────────────────────────────────
   DEMO-MODE BANNER
   Shown at top of page when DEMO_MODE is true so the
   hackathon audience can see the backend is not wired up.
───────────────────────────────────────────────────── */

function injectDemoBanner() {
  if (!window.APP_CONFIG || !window.APP_CONFIG.DEMO_MODE) return;
  if (document.getElementById("demo-banner")) return;

  const banner = document.createElement("div");
  banner.id = "demo-banner";
  banner.innerHTML = `
    <div class="demo-banner-inner">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16"
        fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span>
        <strong>Demo Mode</strong> — Running on localStorage.
        Deploy the AWS backend and set <code>DEMO_MODE: false</code> in <code>js/config.js</code>
        to enable real auth, data persistence and image upload.
      </span>
      <button onclick="document.getElementById('demo-banner').remove()" aria-label="Close banner">×</button>
    </div>
  `;
  document.body.insertBefore(banner, document.body.firstChild);
}

/* ─────────────────────────────────────────────────────
   AUTHENTICATION MODAL
   Shown when a user tries to access a protected action
   (Sell, Wishlist, Profile) while not signed in.
───────────────────────────────────────────────────── */

function injectAuthModal() {
  if (document.getElementById("auth-modal")) return;

  const modal = document.createElement("div");
  modal.id = "auth-modal";
  modal.className = "modal-overlay hidden";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "auth-modal-title");

  modal.innerHTML = `
    <div class="modal auth-modal-box">
      <!-- Modal header -->
      <div class="modal-header">
        <h3 id="auth-modal-title">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20"
            fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:6px;">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <span id="auth-modal-title-text">Sign In</span>
        </h3>
        <button class="modal-close" onclick="UI.closeAuthModal()" aria-label="Close">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"
            fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Tab switcher -->
      <div class="auth-tabs">
        <button id="tab-signin"  class="auth-tab active" onclick="UI.showAuthTab('signin')">Sign In</button>
        <button id="tab-signup"  class="auth-tab"        onclick="UI.showAuthTab('signup')">Create Account</button>
      </div>

      <!-- Sign-In form -->
      <div id="auth-signin-panel" class="auth-panel modal-body">
        <div class="form-group">
          <label for="auth-email">Email</label>
          <input type="email" id="auth-email" placeholder="your@email.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label for="auth-password">Password</label>
          <input type="password" id="auth-password" placeholder="Your password" autocomplete="current-password" />
        </div>
        <div id="auth-error-signin" class="auth-error hidden"></div>
        <button class="btn btn-primary btn-full" id="btn-signin" onclick="UI.handleSignIn()">
          Sign In
        </button>
        <p class="auth-link-row">
          <a onclick="UI.showAuthTab('forgot')">Forgot password?</a>
        </p>
        <div class="auth-demo-note">
          <strong>Demo mode is ON.</strong> Any email/password will work. 
          Deploy the backend for real authentication.
        </div>
      </div>

      <!-- Sign-Up form -->
      <div id="auth-signup-panel" class="auth-panel hidden modal-body">
        <div class="form-group">
          <label for="auth-name">Full Name</label>
          <input type="text" id="auth-name" placeholder="Rahul Sharma" autocomplete="name" />
        </div>
        <div class="form-group">
          <label for="auth-signup-email">Email</label>
          <input type="email" id="auth-signup-email" placeholder="your@email.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label for="auth-signup-password">Password</label>
          <input type="password" id="auth-signup-password" placeholder="Min 8 chars, 1 number, 1 uppercase" autocomplete="new-password" />
        </div>
        <div class="form-group">
          <label>University</label>
          <div class="fixed-field">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17"
              fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
            <span>Lovely Professional University (LPU)</span>
          </div>
        </div>
        <div id="auth-error-signup" class="auth-error hidden"></div>
        <button class="btn btn-primary btn-full" id="btn-signup" onclick="UI.handleSignUp()">
          Create Account
        </button>
      </div>

      <!-- Email verification panel -->
      <div id="auth-verify-panel" class="auth-panel hidden modal-body">
        <p style="margin-bottom:1rem;color:var(--text-secondary);">
          A 6-digit verification code was sent to your email. Enter it below.
        </p>
        <div class="form-group">
          <label for="auth-verify-code">Verification Code</label>
          <input type="text" id="auth-verify-code" placeholder="123456" inputmode="numeric" maxlength="6" />
        </div>
        <div id="auth-error-verify" class="auth-error hidden"></div>
        <button class="btn btn-primary btn-full" onclick="UI.handleVerify()">Verify Email</button>
      </div>

      <!-- Forgot password panel -->
      <div id="auth-forgot-panel" class="auth-panel hidden modal-body">
        <p style="margin-bottom:1rem;color:var(--text-secondary);">
          Enter your email and we will send a reset code.
        </p>
        <div class="form-group">
          <label for="auth-forgot-email">Email</label>
          <input type="email" id="auth-forgot-email" placeholder="your@email.com" />
        </div>
        <div id="auth-error-forgot" class="auth-error hidden"></div>
        <button class="btn btn-primary btn-full" onclick="UI.handleForgotPassword()">Send Reset Code</button>
        <p class="auth-link-row"><a onclick="UI.showAuthTab('signin')">← Back to Sign In</a></p>
      </div>

      <!-- Reset password panel -->
      <div id="auth-reset-panel" class="auth-panel hidden modal-body">
        <div class="form-group">
          <label for="auth-reset-code">Reset Code</label>
          <input type="text" id="auth-reset-code" placeholder="6-digit code from email" inputmode="numeric" maxlength="6" />
        </div>
        <div class="form-group">
          <label for="auth-new-password">New Password</label>
          <input type="password" id="auth-new-password" placeholder="Min 8 chars, 1 number, 1 uppercase" />
        </div>
        <div id="auth-error-reset" class="auth-error hidden"></div>
        <button class="btn btn-primary btn-full" onclick="UI.handleResetPassword()">Reset Password</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Close on overlay click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) UI.closeAuthModal();
  });

  // Allow Enter key on password fields
  modal.querySelectorAll("input").forEach(input => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const activePanel = modal.querySelector(".auth-panel:not(.hidden)");
        const btn = activePanel && activePanel.querySelector(".btn-primary");
        if (btn) btn.click();
      }
    });
  });
}

/* ─────────────────────────────────────────────────────
   AUTH MODAL ACTIONS
───────────────────────────────────────────────────── */

let _pendingSignUpEmail = "";
let _pendingResetEmail  = "";

function openAuthModal(defaultTab = "signin") {
  injectAuthModal();
  const modal = document.getElementById("auth-modal");
  modal.classList.remove("hidden");
  showAuthTab(defaultTab);
  document.getElementById("auth-email") && document.getElementById("auth-email").focus();
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.classList.add("hidden");
}

function showAuthTab(tab) {
  const panels = ["signin", "signup", "verify", "forgot", "reset"];
  const tabs    = ["signin", "signup"];

  panels.forEach(p => {
    const el = document.getElementById("auth-" + p + "-panel");
    if (el) el.classList.toggle("hidden", p !== tab);
  });
  tabs.forEach(t => {
    const btn = document.getElementById("tab-" + t);
    if (btn) btn.classList.toggle("active", t === tab);
  });

  // Update title
  const titles = {
    signin: "Sign In",
    signup: "Create Account",
    verify: "Verify Email",
    forgot: "Forgot Password",
    reset:  "Reset Password",
  };
  const titleEl = document.getElementById("auth-modal-title-text");
  if (titleEl) titleEl.textContent = titles[tab] || "Sign In";
}

function _setAuthError(panel, message) {
  const el = document.getElementById("auth-error-" + panel);
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("hidden", !message);
}

function _setButtonLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? "Please wait…" : btn.dataset.originalText || btn.textContent;
  if (loading && !btn.dataset.originalText) btn.dataset.originalText = btn.textContent;
  if (!loading) delete btn.dataset.originalText;
}

async function handleSignIn() {
  const email    = (document.getElementById("auth-email")    || {}).value || "";
  const password = (document.getElementById("auth-password") || {}).value || "";

  _setAuthError("signin", "");
  if (!email || !password) {
    _setAuthError("signin", "Please enter your email and password.");
    return;
  }

  _setButtonLoading("btn-signin", true);
  try {
    const result = await window.AUTH.signIn({ email, password });
    if (result.success) {
      closeAuthModal();
      if (typeof showToast === "function") showToast("Welcome back, " + result.user.name + "!", "success");
      // Refresh the UI
      if (typeof renderProfile === "function" && currentPage === "profile") renderProfile();
      if (typeof updateWishlistBadge === "function") updateWishlistBadge();
    }
  } catch (err) {
    _setAuthError("signin", err.message);
  } finally {
    _setButtonLoading("btn-signin", false);
  }
}

async function handleSignUp() {
  const name     = (document.getElementById("auth-name")            || {}).value || "";
  const email    = (document.getElementById("auth-signup-email")    || {}).value || "";
  const password = (document.getElementById("auth-signup-password") || {}).value || "";

  _setAuthError("signup", "");
  if (!name || !email || !password) {
    _setAuthError("signup", "Please fill in all fields.");
    return;
  }
  if (password.length < 8) {
    _setAuthError("signup", "Password must be at least 8 characters.");
    return;
  }

  _setButtonLoading("btn-signup", true);
  try {
    const result = await window.AUTH.signUp({ name, email, password });
    if (result.success) {
      _pendingSignUpEmail = email;
      if (result.needsVerification) {
        showAuthTab("verify");
        if (typeof showToast === "function") showToast("Verification code sent to " + email, "info");
      } else {
        showAuthTab("signin");
        if (typeof showToast === "function") showToast("Account created! Please sign in.", "success");
      }
    }
  } catch (err) {
    _setAuthError("signup", err.message);
  } finally {
    _setButtonLoading("btn-signup", false);
  }
}

async function handleVerify() {
  const code = (document.getElementById("auth-verify-code") || {}).value || "";
  _setAuthError("verify", "");
  if (!code || code.length < 6) {
    _setAuthError("verify", "Please enter the 6-digit code from your email.");
    return;
  }
  try {
    const result = await window.AUTH.confirmSignUp({ email: _pendingSignUpEmail, code });
    if (result.success) {
      showAuthTab("signin");
      if (typeof showToast === "function") showToast("Email verified! You can now sign in.", "success");
    }
  } catch (err) {
    _setAuthError("verify", err.message);
  }
}

async function handleForgotPassword() {
  const email = (document.getElementById("auth-forgot-email") || {}).value || "";
  _setAuthError("forgot", "");
  if (!email) {
    _setAuthError("forgot", "Please enter your email address.");
    return;
  }
  try {
    const result = await window.AUTH.forgotPassword(email);
    if (result.success) {
      _pendingResetEmail = email;
      showAuthTab("reset");
      if (typeof showToast === "function") showToast("Reset code sent to " + email, "info");
    }
  } catch (err) {
    _setAuthError("forgot", err.message);
  }
}

async function handleResetPassword() {
  const code        = (document.getElementById("auth-reset-code")     || {}).value || "";
  const newPassword = (document.getElementById("auth-new-password")   || {}).value || "";
  _setAuthError("reset", "");
  if (!code || !newPassword) {
    _setAuthError("reset", "Please fill in both fields.");
    return;
  }
  try {
    const result = await window.AUTH.confirmNewPassword({
      email: _pendingResetEmail,
      code,
      newPassword,
    });
    if (result.success) {
      showAuthTab("signin");
      if (typeof showToast === "function") showToast("Password reset! Please sign in.", "success");
    }
  } catch (err) {
    _setAuthError("reset", err.message);
  }
}

/* ─────────────────────────────────────────────────────
   NAVBAR — user state rendering
───────────────────────────────────────────────────── */

/**
 * Update the navbar to show a user menu (or sign-in link)
 * depending on auth state.
 */
function updateNavbarAuthState(user) {
  // Find or create auth nav item
  let authNavEl = document.getElementById("nav-auth-btn");
  const navLinks = document.getElementById("nav-links");
  if (!navLinks) return;

  if (!authNavEl) {
    authNavEl = document.createElement("a");
    authNavEl.id = "nav-auth-btn";
    authNavEl.className = "nav-link";
    authNavEl.setAttribute("role", "button");
    navLinks.appendChild(authNavEl);
  }

  if (user && window.AUTH.isAuthenticated()) {
    const initials = user.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
    authNavEl.innerHTML = `<span class="nav-avatar">${initials}</span>`;
    authNavEl.title = user.name;
    authNavEl.onclick = () => {
      if (typeof navigate === "function") navigate("profile");
    };
  } else {
    authNavEl.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17"
        fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
        <polyline points="10 17 15 12 10 7"/>
        <line x1="15" y1="12" x2="3" y2="12"/>
      </svg> Sign In`;
    authNavEl.onclick = () => openAuthModal("signin");
  }
}

/* ─────────────────────────────────────────────────────
   LOADING SKELETON  (product grid placeholder)
───────────────────────────────────────────────────── */

function showProductSkeletons(containerId, count = 4) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const card = document.createElement("div");
    card.className = "product-card skeleton-card";
    card.innerHTML = `
      <div class="skeleton skeleton-image"></div>
      <div class="product-body">
        <div class="skeleton skeleton-line short"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line medium"></div>
      </div>
    `;
    container.appendChild(card);
  }
}

/* ─────────────────────────────────────────────────────
   PUBLIC API
───────────────────────────────────────────────────── */

window.UI = {
  injectDemoBanner,
  injectAuthModal,
  openAuthModal,
  closeAuthModal,
  showAuthTab,
  handleSignIn,
  handleSignUp,
  handleVerify,
  handleForgotPassword,
  handleResetPassword,
  updateNavbarAuthState,
  showProductSkeletons,
};
