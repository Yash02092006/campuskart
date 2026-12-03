/**
 * CampusKart — Authentication Module (js/auth.js)
 * =================================================
 * Handles Supabase Auth (registration with email confirmation, login,
 * logout, session restore, resend confirmation, and password recovery).
 * Never fakes authentication when Supabase is not yet configured.
 */

let _currentUser = null;
let _authListeners = [];
let _recoveryListeners = [];
let _authSubBound = false;
let _pendingAuthNotice = null;
let _restorePromise = null;
let _lastSessionKey = "";

function _isLiveAuth() {
  return Boolean(window.CK_SUPABASE && window.CK_SUPABASE.isConfigured());
}

function isAuthenticated() {
  return _isLiveAuth() && _currentUser !== null && Boolean(_currentUser.accessToken);
}

function getCurrentUser() {
  return _currentUser;
}

function _notifyAuthChange() {
  _authListeners.forEach((cb) => {
    try { cb(_currentUser); } catch {}
  });
}

function _notifyPasswordRecovery() {
  _recoveryListeners.forEach((cb) => {
    try { cb(); } catch {}
  });
}

function onAuthChange(cb) {
  _authListeners.push(cb);
}

function onPasswordRecovery(cb) {
  _recoveryListeners.push(cb);
}

async function _loadLiveUserFromSession(session) {
  const client = window.CK_SUPABASE.getClient();
  if (!client || !session || !session.user) {
    _currentUser = null;
    return null;
  }

  const authUser = session.user;
  let profile = null;
  try {
    const { data, error } = await client.rpc("get_my_profile");
    if (!error && Array.isArray(data) && data.length > 0) {
      profile = data[0];
    }
  } catch {}

  if (profile && profile.account_status === "suspended") {
    await client.auth.signOut();
    _currentUser = null;
    _lastSessionKey = "";
    throw new Error("This account has been suspended. Please contact support.");
  }

  if (profile && profile.account_status === "deactivated") {
    await client.auth.signOut();
    _currentUser = null;
    _lastSessionKey = "";
    throw new Error("This account has been deactivated.");
  }

  const meta = authUser.user_metadata || {};
  const defaultCampus = window.CK_CAMPUS.defaultId();

  _currentUser = {
    userId:        authUser.id,
    name:          (profile && profile.full_name) || meta.full_name || meta.name || "CampusKart Member",
    email:         authUser.email || "",
    campus:        (profile && profile.campus) || meta.campus || defaultCampus,
    role:          (profile && profile.role) || "member",
    accountStatus: (profile && profile.account_status) || "active",
    allowCalls:    Boolean(profile && profile.allow_calls),
    contactPhone:  (profile && profile.contact_phone) || "",
    createdAt:     (profile && profile.created_at) || authUser.created_at,
    accessToken:   session.access_token,
  };
  _lastSessionKey = _sessionKey(session);

  return _currentUser;
}

function _sessionKey(session) {
  if (!session || !session.user) return "";
  return `${session.user.id}:${session.access_token || ""}`;
}

function _bindSupabaseAuthListener() {
  if (_authSubBound || !_isLiveAuth()) return;
  const client = window.CK_SUPABASE.getClient();
  if (!client) return;

  _authSubBound = true;
  client.auth.onAuthStateChange(async (event, session) => {
    // INITIAL_SESSION is already handled deterministically by restoreSession()
    if (event === "INITIAL_SESSION") return;

    if (event === "PASSWORD_RECOVERY") {
      try {
        await _loadLiveUserFromSession(session);
        _lastSessionKey = _sessionKey(session);
        _notifyAuthChange();
      } catch {}
      _notifyPasswordRecovery();
      return;
    }

    if (event === "SIGNED_OUT" || !session) {
      _currentUser = null;
      _lastSessionKey = "";
      _notifyAuthChange();
      return;
    }

    if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
      const nextKey = _sessionKey(session);
      if (event === "SIGNED_IN" && nextKey && nextKey === _lastSessionKey && _currentUser) {
        return;
      }
      try {
        await _loadLiveUserFromSession(session);
        _lastSessionKey = nextKey;
        _notifyAuthChange();
      } catch (err) {
        if (err && /suspended|deactivated/i.test(err.message || "")) {
          _currentUser = null;
          _lastSessionKey = "";
          _pendingAuthNotice = { type: "error", message: err.message };
          _notifyAuthChange();
        }
      }
    }
  });
}

function _extractOAuthCallbackNotice() {
  try {
    const searchParams = new URLSearchParams(window.location.search || "");
    const rawHash = (window.location.hash || "").replace(/^#/, "");
    const hashParams = rawHash.includes("=") ? new URLSearchParams(rawHash) : new URLSearchParams();

    const errParam = searchParams.get("error") || hashParams.get("error") || "";
    const errCode  = searchParams.get("error_code") || hashParams.get("error_code") || "";
    const errDesc  = searchParams.get("error_description") || hashParams.get("error_description") || "";

    if (!errParam && !errCode) return;

    const combined = `${errParam} ${errCode} ${errDesc}`.trim();
    const isCancelled = errParam === "access_denied" || /access_denied|cancel|denied/i.test(combined);
    const message = isCancelled
      ? "Google sign-in was cancelled. You can try again or sign in with your email and password."
      : _friendlyAuthError({ message: errDesc || errParam, code: errCode });

    _pendingAuthNotice = {
      type: isCancelled ? "info" : "error",
      message,
    };

    // Strip OAuth error params cleanly without altering normal query/route state
    ["error", "error_code", "error_description"].forEach((k) => {
      searchParams.delete(k);
      hashParams.delete(k);
    });
    const nextSearch = searchParams.toString();
    const nextHash   = hashParams.toString();
    const cleanUrl   = window.location.pathname +
      (nextSearch ? `?${nextSearch}` : "") +
      (nextHash ? `#${nextHash}` : "");
    window.history.replaceState({}, document.title, cleanUrl);
  } catch {}
}

function consumeAuthNotice() {
  const notice = _pendingAuthNotice;
  _pendingAuthNotice = null;
  return notice;
}

async function restoreSession() {
  if (_restorePromise) return _restorePromise;

  _restorePromise = (async () => {
    _extractOAuthCallbackNotice();

    if (!_isLiveAuth()) {
      _currentUser = null;
      _lastSessionKey = "";
      _notifyAuthChange();
      return null;
    }

    const client = window.CK_SUPABASE.getClient();
    try {
      const { data, error } = await client.auth.getSession();
      if (error || !data || !data.session) {
        _currentUser = null;
        _lastSessionKey = "";
      } else {
        await _loadLiveUserFromSession(data.session);
        _lastSessionKey = _sessionKey(data.session);
      }
    } catch (err) {
      if (err && /suspended|deactivated/i.test(err.message || "")) {
        _pendingAuthNotice = { type: "error", message: err.message };
      }
      _currentUser = null;
      _lastSessionKey = "";
    }

    _bindSupabaseAuthListener();
    _notifyAuthChange();
    return _currentUser;
  })();

  try {
    return await _restorePromise;
  } finally {
    _restorePromise = null;
  }
}

async function refreshProfile() {
  if (!_isLiveAuth()) return null;
  const client = window.CK_SUPABASE.getClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  if (!data || !data.session) return null;
  const user = await _loadLiveUserFromSession(data.session);
  _notifyAuthChange();
  return user;
}

function evaluatePasswordStrength(password) {
  const pw = password || "";
  if (!pw) return { score: 0, label: "", color: "transparent", valid: false };

  let checks = 0;
  if (pw.length >= 8)           checks++;
  if (/[a-z]/.test(pw))         checks++;
  if (/[A-Z]/.test(pw))         checks++;
  if (/[0-9]/.test(pw))         checks++;
  if (/[^A-Za-z0-9]/.test(pw))  checks++;

  if (pw.length < 8) {
    return { score: 20, label: "Too short (min 8 chars)", color: "var(--danger)", valid: false };
  }
  if (checks <= 2) {
    return { score: 40, label: "Weak — add uppercase & numbers", color: "var(--danger)", valid: true };
  }
  if (checks === 3) {
    return { score: 65, label: "Fair — add a symbol or mixed case", color: "var(--warning)", valid: true };
  }
  if (checks === 4) {
    return { score: 85, label: "Good", color: "var(--info)", valid: true };
  }
  return { score: 100, label: "Strong", color: "var(--success)", valid: true };
}

async function signUp({ name, email, password, confirmPassword, campus, acceptedTerms }) {
  const cleanName   = (name || "").trim();
  const cleanEmail  = (email || "").trim().toLowerCase();
  const cleanCampus = (campus || "").trim().toLowerCase();

  if (!cleanName || cleanName.length > 100) {
    throw new Error("Please enter your full name (1–100 characters).");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
  if (password !== confirmPassword) {
    throw new Error("Passwords do not match.");
  }
  if (!window.CK_CAMPUS.list().some((c) => c.id === cleanCampus)) {
    throw new Error("Please choose your campus.");
  }
  if (!acceptedTerms) {
    throw new Error("Please accept the Terms of Use and Privacy Policy to continue.");
  }

  if (!_isLiveAuth()) {
    throw new Error(
      "Authentication service is not configured yet. Add your Supabase URL and public anon key in js/config.js to enable account registration."
    );
  }

  const client = window.CK_SUPABASE.getClient();
  const redirectUrl = window.location.origin + window.location.pathname;
  let result;
  try {
    result = await client.auth.signUp({
      email:    cleanEmail,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: cleanName,
          name:      cleanName,
          campus:    cleanCampus,
        },
      },
    });
  } catch (err) {
    throw new Error(_friendlyAuthError(err));
  }

  const { data, error } = result || {};
  if (error) {
    if (_isDuplicateSignupError(error)) {
      return {
        success:                 false,
        possibleExistingAccount: true,
        email:                   cleanEmail,
        message:                 "An account with this email may already exist. Try logging in instead.",
      };
    }
    throw new Error(_friendlyAuthError(error));
  }

  // When email confirmation is enabled, Supabase intentionally returns an existing
  // user with an empty identities array instead of exposing account existence via error.
  const identities = data && data.user ? data.user.identities : null;
  if (data && data.user && Array.isArray(identities) && identities.length === 0) {
    return {
      success:                 false,
      possibleExistingAccount: true,
      email:                   cleanEmail,
      message:                 "An account with this email may already exist. Try logging in instead.",
    };
  }

  const needsConfirmation = Boolean(data && data.user && !data.session);
  if (data && data.session) {
    await _loadLiveUserFromSession(data.session);
    _notifyAuthChange();
  }

  return {
    success:                true,
    email:                  cleanEmail,
    needsEmailConfirmation: needsConfirmation,
    message: needsConfirmation
      ? "Account created. Check your email and click the confirmation link before signing in."
      : "Account created and signed in.",
  };
}

async function signInWithGoogle() {
  if (!_isLiveAuth()) {
    throw new Error(
      "Authentication service is not configured yet. Add your Supabase URL and public anon key in js/config.js to continue with Google."
    );
  }

  const client = window.CK_SUPABASE.getClient();
  let result;
  try {
    result = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  } catch (err) {
    throw new Error(_friendlyAuthError(err));
  }

  const { data, error } = result || {};
  if (error) throw new Error(_friendlyAuthError(error));
  return { success: true, url: data && data.url ? data.url : "" };
}

async function resendConfirmation(email) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!_isLiveAuth()) {
    throw new Error("Authentication service is not configured yet.");
  }

  const client = window.CK_SUPABASE.getClient();
  const redirectUrl = window.location.origin + window.location.pathname;
  const { error } = await client.auth.resend({
    type:    "signup",
    email:   cleanEmail,
    options: { emailRedirectTo: redirectUrl },
  });
  if (error) throw new Error(_friendlyAuthError(error));
  return { success: true, message: "Confirmation email resent to " + cleanEmail + "." };
}

async function signIn({ email, password }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password) {
    throw new Error("Please enter your password.");
  }

  if (!_isLiveAuth()) {
    throw new Error(
      "Authentication service is not configured yet. Add your Supabase URL and public anon key in js/config.js to sign in."
    );
  }

  const client = window.CK_SUPABASE.getClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) throw new Error(_friendlyAuthError(error));

  const user = await _loadLiveUserFromSession(data.session);
  _notifyAuthChange();
  return { success: true, user };
}

async function signOut() {
  if (_isLiveAuth()) {
    const client = window.CK_SUPABASE.getClient();
    if (client) await client.auth.signOut();
  }
  _currentUser = null;
  _lastSessionKey = "";
  _notifyAuthChange();
}

async function forgotPassword(email) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  if (!_isLiveAuth()) {
    throw new Error(
      "Password reset requires a connected Supabase project. Configure js/config.js first."
    );
  }

  const client = window.CK_SUPABASE.getClient();
  const redirectUrl = window.location.origin + window.location.pathname;
  const { error } = await client.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: redirectUrl,
  });
  if (error) throw new Error(_friendlyAuthError(error));

  return {
    success: true,
    message: "Password reset link sent to " + cleanEmail + ".",
  };
}

async function updatePassword(newPassword, confirmPassword) {
  if (!newPassword || newPassword.length < 8) {
    throw new Error("New password must be at least 8 characters long.");
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    throw new Error("Passwords do not match.");
  }

  if (!_isLiveAuth()) {
    throw new Error("Password update requires a connected Supabase project.");
  }

  const client = window.CK_SUPABASE.getClient();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(_friendlyAuthError(error));

  return { success: true, message: "Password updated successfully." };
}

function _isDuplicateSignupError(err) {
  const msg  = ((err && err.message) || "").toLowerCase();
  const code = ((err && err.code) || "").toLowerCase();
  return (
    code === "user_already_exists" ||
    code === "email_exists" ||
    msg.includes("user already registered") ||
    msg.includes("already exists")
  );
}

function _friendlyAuthError(err) {
  const msg  = (err && err.message) || "";
  const code = ((err && err.code) || "").toLowerCase();
  const name = (err && err.name) || "";

  if (
    name === "AuthRetryableFetchError" ||
    err && err.status === 0 ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(msg) ||
    (typeof navigator !== "undefined" && navigator.onLine === false)
  ) {
    return "Network error while connecting to authentication service. Check your internet connection and try again.";
  }
  if (msg.includes("Email not confirmed")) {
    return "Please confirm your email via the verification link sent to your inbox before signing in.";
  }
  if (msg.includes("Invalid login credentials")) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }
  if (_isDuplicateSignupError(err)) {
    return "An account with this email may already exist. Try logging in instead.";
  }
  if (/unsupported provider|provider is not enabled|oauth.*disabled/i.test(msg) || code === "validation_failed") {
    return "Google sign-in is not configured on this project yet. Please sign in with email and password.";
  }
  if (/access_denied|cancel|denied/i.test(msg)) {
    return "Google sign-in was cancelled. You can try again or sign in with email and password.";
  }
  if (msg.includes("Password should be at least")) {
    return "Password must be at least 8 characters long.";
  }
  if (msg.includes("rate limit") || msg.includes("Email rate limit")) {
    return "Too many email requests. Please wait a minute before trying again.";
  }
  return msg || "Authentication request failed. Please try again.";
}

window.AUTH = {
  isLiveAuth:               _isLiveAuth,
  restoreSession,
  refreshProfile,
  consumeAuthNotice,
  evaluatePasswordStrength,
  signUp,
  signInWithGoogle,
  resendConfirmation,
  signIn,
  signOut,
  forgotPassword,
  updatePassword,
  isAuthenticated,
  getCurrentUser,
  onAuthChange,
  onPasswordRecovery,
};
