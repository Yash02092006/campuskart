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
    throw new Error("This account has been suspended. Please contact support.");
  }

  if (profile && profile.account_status === "deactivated") {
    await client.auth.signOut();
    _currentUser = null;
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

  return _currentUser;
}

function _bindSupabaseAuthListener() {
  if (_authSubBound || !_isLiveAuth()) return;
  const client = window.CK_SUPABASE.getClient();
  if (!client) return;

  _authSubBound = true;
  client.auth.onAuthStateChange(async (event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      try {
        await _loadLiveUserFromSession(session);
        _notifyAuthChange();
      } catch {}
      _notifyPasswordRecovery();
      return;
    }

    if (event === "SIGNED_OUT" || !session) {
      _currentUser = null;
      _notifyAuthChange();
      return;
    }

    if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
      try {
        await _loadLiveUserFromSession(session);
      } catch {
        _currentUser = null;
      }
      _notifyAuthChange();
    }
  });
}

async function restoreSession() {
  if (!_isLiveAuth()) {
    _currentUser = null;
    _notifyAuthChange();
    return null;
  }

  _bindSupabaseAuthListener();
  const client = window.CK_SUPABASE.getClient();
  try {
    const { data, error } = await client.auth.getSession();
    if (error || !data || !data.session) {
      _currentUser = null;
      _notifyAuthChange();
      return null;
    }
    await _loadLiveUserFromSession(data.session);
  } catch {
    _currentUser = null;
  }

  _notifyAuthChange();
  return _currentUser;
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
  const { data, error } = await client.auth.signUp({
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

  if (error) throw new Error(_friendlyAuthError(error));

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

function _friendlyAuthError(err) {
  const msg = (err && err.message) || "";
  if (msg.includes("Email not confirmed")) {
    return "Please confirm your email via the verification link sent to your inbox before signing in.";
  }
  if (msg.includes("Invalid login credentials")) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }
  if (msg.includes("User already registered")) {
    return "An account with this email already exists. Try signing in instead.";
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
  evaluatePasswordStrength,
  signUp,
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
