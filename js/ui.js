/**
 * CampusKart — UI Helpers & Authentication Modal (js/ui.js)
 * ==========================================================
 * Provides polished registration, sign-in, email confirmation,
 * forgot-password, and password-recovery flows with inline validation,
 * password visibility toggles, strength meter, and Terms acceptance.
 */

let _pendingConfirmationEmail = "";

function _buildCampusOptionsHtml() {
  const list = (window.CK_CAMPUS && window.CK_CAMPUS.list()) || [];
  return list
    .map((c) => `<option value="${c.id}">${c.label}</option>`)
    .join("");
}

function _eyeIconSvg(visible) {
  if (visible) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
}

function togglePasswordField(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const showing = input.type === "text";
  input.type = showing ? "password" : "text";
  if (btn) {
    btn.innerHTML = _eyeIconSvg(!showing);
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    btn.setAttribute("aria-pressed", String(!showing));
  }
}

function updatePasswordStrength(prefix = "signup") {
  const inputId = prefix === "recovery" ? "auth-recovery-password" : "auth-signup-password";
  const fillEl  = document.getElementById(prefix + "-strength-fill");
  const textEl  = document.getElementById(prefix + "-strength-text");
  const input   = document.getElementById(inputId);
  if (!input || !fillEl || !textEl) return;

  const res = window.AUTH.evaluatePasswordStrength(input.value);
  fillEl.style.width = res.score + "%";
  fillEl.style.backgroundColor = res.color;
  textEl.textContent = res.label || "Use at least 8 characters with letters and numbers";
}

function toggleTermsSummary() {
  const box = document.getElementById("auth-terms-summary");
  if (box) box.classList.toggle("hidden");
}

function _setFieldError(id, msg) {
  const errEl = document.getElementById("err-" + id);
  const input = document.getElementById(id);
  if (errEl) {
    errEl.textContent = msg || "";
    errEl.classList.toggle("hidden", !msg);
  }
  if (input) {
    input.classList.toggle("input-invalid", Boolean(msg));
  }
}

function _clearAllFieldErrors() {
  [
    "auth-email", "auth-password",
    "auth-name", "auth-signup-email", "auth-signup-campus",
    "auth-signup-password", "auth-signup-confirm", "auth-terms",
    "auth-forgot-email", "auth-recovery-password", "auth-recovery-confirm",
  ].forEach((id) => _setFieldError(id, ""));
  ["signin", "signup", "forgot", "recovery"].forEach((p) => _setAuthError(p, ""));
}

function injectAuthModal() {
  if (document.getElementById("auth-modal")) return;

  const modal = document.createElement("div");
  modal.id = "auth-modal";
  modal.className = "modal-overlay hidden";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "auth-modal-title-text");

  modal.innerHTML = `
    <div class="modal auth-modal-box">
      <div class="modal-header">
        <h3>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20"
            fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <span id="auth-modal-title-text">Sign In</span>
        </h3>
        <button type="button" class="modal-close" onclick="UI.closeAuthModal()" aria-label="Close">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"
            fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div class="auth-tabs" id="auth-tabs-bar">
        <button type="button" id="tab-signin" class="auth-tab active" onclick="UI.showAuthTab('signin')">Sign In</button>
        <button type="button" id="tab-signup" class="auth-tab"        onclick="UI.showAuthTab('signup')">Create Account</button>
      </div>

      <!-- Sign In -->
      <div id="auth-signin-panel" class="auth-panel modal-body">
        <div class="form-group">
          <label for="auth-email">Email Address *</label>
          <input type="email" id="auth-email" placeholder="you@example.com" autocomplete="email" />
          <span id="err-auth-email" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-password">Password *</label>
          <div class="password-field-wrap">
            <input type="password" id="auth-password" placeholder="Enter your password" autocomplete="current-password" />
            <button type="button" class="password-toggle-btn" onclick="UI.togglePasswordField('auth-password', this)" aria-label="Show password" aria-pressed="false">
              ${_eyeIconSvg(false)}
            </button>
          </div>
          <span id="err-auth-password" class="field-error hidden"></span>
        </div>
        <div id="auth-error-signin" class="auth-error hidden"></div>
        <button type="button" class="btn btn-primary btn-full" id="btn-signin" onclick="UI.handleSignIn()">Sign In</button>
        <p class="auth-link-row">
          <a onclick="UI.showAuthTab('forgot')">Forgot password?</a>
        </p>
        <p class="auth-link-row">
          New to CampusKart? <a onclick="UI.showAuthTab('signup')">Create an account</a>
        </p>
      </div>

      <!-- Create Account (no phone number requested) -->
      <div id="auth-signup-panel" class="auth-panel hidden modal-body">
        <div class="form-group">
          <label for="auth-name">Full Name *</label>
          <input type="text" id="auth-name" placeholder="Your full name" maxlength="100" autocomplete="name" />
          <span id="err-auth-name" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-signup-email">Email Address *</label>
          <input type="email" id="auth-signup-email" placeholder="you@example.com" autocomplete="email" />
          <span class="form-hint">Use any valid email address. We will send a confirmation link.</span>
          <span id="err-auth-signup-email" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-signup-campus">Choose your campus *</label>
          <select id="auth-signup-campus">${_buildCampusOptionsHtml()}</select>
          <span id="err-auth-signup-campus" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-signup-password">Password *</label>
          <div class="password-field-wrap">
            <input
              type="password"
              id="auth-signup-password"
              placeholder="Minimum 8 characters"
              autocomplete="new-password"
              oninput="UI.updatePasswordStrength('signup')"
            />
            <button type="button" class="password-toggle-btn" onclick="UI.togglePasswordField('auth-signup-password', this)" aria-label="Show password" aria-pressed="false">
              ${_eyeIconSvg(false)}
            </button>
          </div>
          <div class="password-strength">
            <div class="strength-bar"><div class="strength-fill" id="signup-strength-fill"></div></div>
            <div class="strength-label"><span id="signup-strength-text">Use at least 8 characters with letters and numbers</span></div>
          </div>
          <span id="err-auth-signup-password" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-signup-confirm">Confirm Password *</label>
          <div class="password-field-wrap">
            <input type="password" id="auth-signup-confirm" placeholder="Re-enter your password" autocomplete="new-password" />
            <button type="button" class="password-toggle-btn" onclick="UI.togglePasswordField('auth-signup-confirm', this)" aria-label="Show confirm password" aria-pressed="false">
              ${_eyeIconSvg(false)}
            </button>
          </div>
          <span id="err-auth-signup-confirm" class="field-error hidden"></span>
        </div>

        <div class="form-group">
          <label class="terms-check-row" for="auth-terms">
            <input type="checkbox" id="auth-terms" />
            <span>
              I accept the
              <a href="#" onclick="UI.toggleTermsSummary(); return false;">Terms of Use and Privacy Policy</a> *
            </span>
          </label>
          <span id="err-auth-terms" class="field-error hidden"></span>
          <div id="auth-terms-summary" class="terms-summary-box hidden">
            <strong>Terms &amp; Privacy Summary:</strong> Your display name and selected campus appear on listings you publish. Your email address is never shown publicly, and phone numbers are optional in Account Settings after registration. Listings and messages follow campus community safety rules.
          </div>
        </div>

        <div id="auth-error-signup" class="auth-error hidden"></div>
        <button type="button" class="btn btn-primary btn-full" id="btn-signup" onclick="UI.handleSignUp()">Create Account</button>
        <p class="auth-link-row">
          Already have an account? <a onclick="UI.showAuthTab('signin')">Sign in</a>
        </p>
      </div>

      <!-- Email Confirmation Success Screen -->
      <div id="auth-confirm-panel" class="auth-panel hidden modal-body">
        <div class="auth-success-box">
          <div class="auth-success-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>
          <h4>Check your inbox</h4>
          <p>
            We sent an email confirmation link to <strong id="confirm-email-target">your email</strong>.
            Open the link to activate your account, then return here to sign in.
          </p>
        </div>
        <div id="auth-error-confirm" class="auth-error hidden"></div>
        <div style="display:flex;flex-direction:column;gap:0.65rem;">
          <button type="button" class="btn btn-primary btn-full" onclick="UI.showAuthTab('signin')">Go to Sign In</button>
          <button type="button" class="btn btn-outline btn-full" id="btn-resend-confirm" onclick="UI.handleResendConfirmation()">Resend Confirmation Email</button>
        </div>
      </div>

      <!-- Forgot Password -->
      <div id="auth-forgot-panel" class="auth-panel hidden modal-body">
        <p style="margin-bottom:1rem;color:var(--text-secondary);font-size:0.9375rem;">
          Enter your registered email address and we will send a password reset link.
        </p>
        <div class="form-group">
          <label for="auth-forgot-email">Email Address *</label>
          <input type="email" id="auth-forgot-email" placeholder="you@example.com" autocomplete="email" />
          <span id="err-auth-forgot-email" class="field-error hidden"></span>
        </div>
        <div id="auth-error-forgot" class="auth-error hidden"></div>
        <button type="button" class="btn btn-primary btn-full" id="btn-forgot" onclick="UI.handleForgotPassword()">Send Reset Link</button>
        <p class="auth-link-row"><a onclick="UI.showAuthTab('signin')">← Back to Sign In</a></p>
      </div>

      <!-- Password Recovery (opened via Supabase reset link) -->
      <div id="auth-recovery-panel" class="auth-panel hidden modal-body">
        <p style="margin-bottom:1rem;color:var(--text-secondary);font-size:0.9375rem;">
          Choose a strong new password for your CampusKart account.
        </p>
        <div class="form-group">
          <label for="auth-recovery-password">New Password *</label>
          <div class="password-field-wrap">
            <input
              type="password"
              id="auth-recovery-password"
              placeholder="Minimum 8 characters"
              autocomplete="new-password"
              oninput="UI.updatePasswordStrength('recovery')"
            />
            <button type="button" class="password-toggle-btn" onclick="UI.togglePasswordField('auth-recovery-password', this)" aria-label="Show new password" aria-pressed="false">
              ${_eyeIconSvg(false)}
            </button>
          </div>
          <div class="password-strength">
            <div class="strength-bar"><div class="strength-fill" id="recovery-strength-fill"></div></div>
            <div class="strength-label"><span id="recovery-strength-text">Use at least 8 characters with letters and numbers</span></div>
          </div>
          <span id="err-auth-recovery-password" class="field-error hidden"></span>
        </div>
        <div class="form-group">
          <label for="auth-recovery-confirm">Confirm New Password *</label>
          <div class="password-field-wrap">
            <input type="password" id="auth-recovery-confirm" placeholder="Re-enter new password" autocomplete="new-password" />
            <button type="button" class="password-toggle-btn" onclick="UI.togglePasswordField('auth-recovery-confirm', this)" aria-label="Show confirm password" aria-pressed="false">
              ${_eyeIconSvg(false)}
            </button>
          </div>
          <span id="err-auth-recovery-confirm" class="field-error hidden"></span>
        </div>
        <div id="auth-error-recovery" class="auth-error hidden"></div>
        <button type="button" class="btn btn-primary btn-full" id="btn-recovery" onclick="UI.handleUpdateRecoveryPassword()">Update Password</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) UI.closeAuthModal();
  });

  modal.querySelectorAll("input:not([type='checkbox'])").forEach((input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const activePanel = modal.querySelector(".auth-panel:not(.hidden)");
        const btn = activePanel && activePanel.querySelector(".btn-primary");
        if (btn) btn.click();
      }
    });
  });
}

function openAuthModal(defaultTab = "signin") {
  injectAuthModal();
  _clearAllFieldErrors();
  const modal = document.getElementById("auth-modal");
  modal.classList.remove("hidden");
  showAuthTab(defaultTab);
  const focusEl = defaultTab === "signup"
    ? document.getElementById("auth-name")
    : document.getElementById("auth-email");
  if (focusEl) focusEl.focus();
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.classList.add("hidden");
}

function showAuthTab(tab) {
  _clearAllFieldErrors();
  const panels = ["signin", "signup", "confirm", "forgot", "recovery"];
  const tabs   = ["signin", "signup"];

  panels.forEach((p) => {
    const el = document.getElementById("auth-" + p + "-panel");
    if (el) el.classList.toggle("hidden", p !== tab);
  });
  tabs.forEach((t) => {
    const btn = document.getElementById("tab-" + t);
    if (btn) btn.classList.toggle("active", t === tab);
  });

  const tabsBar = document.getElementById("auth-tabs-bar");
  if (tabsBar) {
    tabsBar.style.display = (tab === "signin" || tab === "signup") ? "flex" : "none";
  }

  const titles = {
    signin:   "Sign In",
    signup:   "Create Account",
    confirm:  "Confirm Your Email",
    forgot:   "Reset Password",
    recovery: "Set New Password",
  };
  const titleEl = document.getElementById("auth-modal-title-text");
  if (titleEl) titleEl.textContent = titles[tab] || "Sign In";
}

function _setAuthError(panel, message) {
  const el = document.getElementById("auth-error-" + panel);
  if (!el) return;
  el.textContent = message || "";
  el.classList.toggle("hidden", !message);
}

function _setButtonLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  if (loading && !btn.dataset.originalText) {
    btn.dataset.originalText = btn.textContent;
  }
  btn.disabled = loading;
  btn.textContent = loading ? "Please wait…" : (btn.dataset.originalText || btn.textContent);
  if (!loading) delete btn.dataset.originalText;
}

async function handleSignIn() {
  _clearAllFieldErrors();
  const email    = ((document.getElementById("auth-email") || {}).value || "").trim();
  const password = (document.getElementById("auth-password") || {}).value || "";

  let hasError = false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    _setFieldError("auth-email", "Enter a valid email address.");
    hasError = true;
  }
  if (!password) {
    _setFieldError("auth-password", "Enter your password.");
    hasError = true;
  }
  if (hasError) return;

  _setButtonLoading("btn-signin", true);
  try {
    const result = await window.AUTH.signIn({ email, password });
    if (result.success) {
      closeAuthModal();
      if (typeof showToast === "function") showToast("Welcome back, " + result.user.name + "!", "success");
      if (typeof onUserSessionUpdated === "function") await onUserSessionUpdated();
    }
  } catch (err) {
    _setAuthError("signin", err.message);
  } finally {
    _setButtonLoading("btn-signin", false);
  }
}

async function handleSignUp() {
  _clearAllFieldErrors();
  const name            = ((document.getElementById("auth-name") || {}).value || "").trim();
  const email           = ((document.getElementById("auth-signup-email") || {}).value || "").trim();
  const campus          = (document.getElementById("auth-signup-campus") || {}).value || "";
  const password        = (document.getElementById("auth-signup-password") || {}).value || "";
  const confirmPassword = (document.getElementById("auth-signup-confirm") || {}).value || "";
  const acceptedTerms   = Boolean((document.getElementById("auth-terms") || {}).checked);

  let hasError = false;
  if (!name || name.length > 100) {
    _setFieldError("auth-name", "Please enter your full name (1–100 characters).");
    hasError = true;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    _setFieldError("auth-signup-email", "Please enter a valid email address.");
    hasError = true;
  }
  if (!campus) {
    _setFieldError("auth-signup-campus", "Please choose your campus.");
    hasError = true;
  }
  if (!password || password.length < 8) {
    _setFieldError("auth-signup-password", "Password must be at least 8 characters long.");
    hasError = true;
  }
  if (!confirmPassword || confirmPassword !== password) {
    _setFieldError("auth-signup-confirm", "Passwords do not match.");
    hasError = true;
  }
  if (!acceptedTerms) {
    _setFieldError("auth-terms", "You must accept the Terms of Use and Privacy Policy.");
    hasError = true;
  }
  if (hasError) return;

  _setButtonLoading("btn-signup", true);
  try {
    const result = await window.AUTH.signUp({ name, email, password, confirmPassword, campus, acceptedTerms });
    if (result.success) {
      if (result.needsEmailConfirmation) {
        _pendingConfirmationEmail = result.email || email.toLowerCase();
        const targetEl = document.getElementById("confirm-email-target");
        if (targetEl) targetEl.textContent = _pendingConfirmationEmail;
        showAuthTab("confirm");
      } else {
        closeAuthModal();
        if (typeof showToast === "function") showToast(result.message, "success");
        if (typeof onUserSessionUpdated === "function") await onUserSessionUpdated();
      }
    }
  } catch (err) {
    _setAuthError("signup", err.message);
  } finally {
    _setButtonLoading("btn-signup", false);
  }
}

async function handleResendConfirmation() {
  if (!_pendingConfirmationEmail) return;
  _setAuthError("confirm", "");
  _setButtonLoading("btn-resend-confirm", true);
  try {
    const res = await window.AUTH.resendConfirmation(_pendingConfirmationEmail);
    if (res.success && typeof showToast === "function") showToast(res.message, "success");
  } catch (err) {
    _setAuthError("confirm", err.message);
  } finally {
    _setButtonLoading("btn-resend-confirm", false);
  }
}

async function handleForgotPassword() {
  _clearAllFieldErrors();
  const email = ((document.getElementById("auth-forgot-email") || {}).value || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    _setFieldError("auth-forgot-email", "Please enter a valid email address.");
    return;
  }

  _setButtonLoading("btn-forgot", true);
  try {
    const result = await window.AUTH.forgotPassword(email);
    if (result.success) {
      if (typeof showToast === "function") showToast(result.message, "success");
      showAuthTab("signin");
    }
  } catch (err) {
    _setAuthError("forgot", err.message);
  } finally {
    _setButtonLoading("btn-forgot", false);
  }
}

async function handleUpdateRecoveryPassword() {
  _clearAllFieldErrors();
  const newPassword     = (document.getElementById("auth-recovery-password") || {}).value || "";
  const confirmPassword = (document.getElementById("auth-recovery-confirm") || {}).value || "";

  let hasError = false;
  if (!newPassword || newPassword.length < 8) {
    _setFieldError("auth-recovery-password", "Password must be at least 8 characters long.");
    hasError = true;
  }
  if (confirmPassword !== newPassword) {
    _setFieldError("auth-recovery-confirm", "Passwords do not match.");
    hasError = true;
  }
  if (hasError) return;

  _setButtonLoading("btn-recovery", true);
  try {
    const result = await window.AUTH.updatePassword(newPassword, confirmPassword);
    if (result.success) {
      closeAuthModal();
      if (typeof showToast === "function") showToast(result.message, "success");
    }
  } catch (err) {
    _setAuthError("recovery", err.message);
  } finally {
    _setButtonLoading("btn-recovery", false);
  }
}

function updateNavbarAuthState(user) {
  const navLinks = document.getElementById("nav-links");
  if (!navLinks) return;

  let authNavEl = document.getElementById("nav-auth-btn");
  if (!authNavEl) {
    authNavEl = document.createElement("a");
    authNavEl.id = "nav-auth-btn";
    authNavEl.className = "nav-link";
    authNavEl.setAttribute("role", "button");
    authNavEl.setAttribute("tabindex", "0");
    const themeBtn = document.getElementById("theme-toggle-desktop");
    if (themeBtn) navLinks.insertBefore(authNavEl, themeBtn);
    else navLinks.appendChild(authNavEl);
  }

  const mobileAuthLink = document.getElementById("mobile-auth-link");
  const signOutBtn = document.getElementById("btn-signout");

  if (user && window.AUTH && window.AUTH.isAuthenticated()) {
    const initials = (user.name || "C")
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    authNavEl.innerHTML = `<span class="nav-avatar">${initials}</span>`;
    authNavEl.title = `${user.name} (Profile & Settings)`;
    authNavEl.onclick = () => { if (typeof navigate === "function") navigate("profile"); };

    if (mobileAuthLink) {
      mobileAuthLink.innerHTML = `<i data-lucide="user-check"></i> <span>${user.name} (Account)</span>`;
      mobileAuthLink.onclick = () => {
        if (typeof closeMobileMenu === "function") closeMobileMenu();
        if (typeof navigate === "function") navigate("profile");
      };
    }
    if (signOutBtn) signOutBtn.style.display = "inline-flex";
  } else {
    authNavEl.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16"
        fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
        <polyline points="10 17 15 12 10 7"/>
        <line x1="15" y1="12" x2="3" y2="12"/>
      </svg> <span>Sign In</span>`;
    authNavEl.title = "Sign In or Create Account";
    authNavEl.onclick = () => openAuthModal("signin");

    if (mobileAuthLink) {
      mobileAuthLink.innerHTML = `<i data-lucide="log-in"></i> <span>Sign In / Create Account</span>`;
      mobileAuthLink.onclick = () => {
        if (typeof closeMobileMenu === "function") closeMobileMenu();
        openAuthModal("signin");
      };
    }
    if (signOutBtn) signOutBtn.style.display = "none";
  }
}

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

window.UI = {
  injectAuthModal,
  openAuthModal,
  closeAuthModal,
  showAuthTab,
  togglePasswordField,
  updatePasswordStrength,
  toggleTermsSummary,
  handleSignIn,
  handleSignUp,
  handleResendConfirmation,
  handleForgotPassword,
  handleUpdateRecoveryPassword,
  updateNavbarAuthState,
  showProductSkeletons,
};
