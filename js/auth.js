/**
 * CampusKart — Authentication Module  (js/auth.js)
 * ==================================================
 * Handles Cognito authentication: sign-up, sign-in,
 * sign-out, session restore, password reset.
 *
 * Uses the Amazon Cognito Identity SDK (loaded via CDN
 * in index.html when DEMO_MODE is false).
 *
 * When DEMO_MODE is true every function falls back to
 * the localStorage-based demo profile so the app still
 * works without an AWS backend.
 */

/* ─────────────────────────────────────────────────────
   INTERNAL STATE
───────────────────────────────────────────────────── */
let _currentUser  = null;   // { userId, name, email, college, token }
let _cognitoUser  = null;   // raw AmazonCognito CognitoUser object
let _userPool     = null;   // CognitoUserPool instance
let _authReady    = false;  // set to true after first session-restore attempt

/* ─────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────── */

/** Safely decode a JWT payload (no signature verification – that is
 *  done server-side by API Gateway). Used only to read display data. */
function _decodeJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

/** Return the stored ID token (used as the Bearer token for API calls). */
function getIdToken() {
  if (window.APP_CONFIG.DEMO_MODE) return "demo-token";
  try {
    const session = _cognitoUser && _cognitoUser.getSignInUserSession();
    return session ? session.getIdToken().getJwtToken() : null;
  } catch {
    return null;
  }
}

/** Return true if there is a valid signed-in session. */
function isAuthenticated() {
  if (window.APP_CONFIG.DEMO_MODE) return true;   // demo always "authenticated"
  return _currentUser !== null && getIdToken() !== null;
}

/** Return the current user object (or null). */
function getCurrentUser() {
  return _currentUser;
}

/* ─────────────────────────────────────────────────────
   COGNITO POOL INITIALISATION
───────────────────────────────────────────────────── */

function _initCognitoPool() {
  if (window.APP_CONFIG.DEMO_MODE) return null;

  // amazon-cognito-identity-js must be loaded via CDN before this runs
  if (typeof AmazonCognitoIdentity === "undefined") {
    console.warn("CampusKart: Cognito SDK not loaded – running in demo mode.");
    return null;
  }

  const poolData = {
    UserPoolId: window.APP_CONFIG.COGNITO_USER_POOL_ID,
    ClientId:   window.APP_CONFIG.COGNITO_CLIENT_ID,
  };
  _userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);
  return _userPool;
}

/* ─────────────────────────────────────────────────────
   SESSION RESTORE  (called on page load)
───────────────────────────────────────────────────── */

/**
 * Try to restore an existing Cognito session.
 * Returns a Promise that resolves when the check is complete
 * (regardless of whether the user was signed in).
 */
function restoreSession() {
  return new Promise((resolve) => {
    _authReady = false;

    // ── Demo mode fallback ─────────────────────────────
    if (window.APP_CONFIG.DEMO_MODE) {
      const stored = _lsGetProfile();
      if (stored) {
        _currentUser = {
          userId:  "demo-user",
          name:    stored.name  || "Demo Student",
          email:   "demo@lpu.in",
          college: window.APP_CONFIG.UNIVERSITY,
          token:   "demo-token",
          isDemo:  true,
        };
      }
      _authReady = true;
      _onAuthStateChange();
      resolve(_currentUser);
      return;
    }

    // ── Real Cognito session ───────────────────────────
    if (!_initCognitoPool()) {
      _authReady = true;
      resolve(null);
      return;
    }

    const cognitoUser = _userPool.getCurrentUser();
    if (!cognitoUser) {
      _authReady = true;
      _onAuthStateChange();
      resolve(null);
      return;
    }

    cognitoUser.getSession((err, session) => {
      if (err || !session || !session.isValid()) {
        _currentUser  = null;
        _cognitoUser  = null;
        _authReady    = true;
        _onAuthStateChange();
        resolve(null);
        return;
      }
      _cognitoUser = cognitoUser;
      const payload = _decodeJwt(session.getIdToken().getJwtToken());
      _currentUser = {
        userId:  payload.sub,
        name:    payload.name   || payload["cognito:username"],
        email:   payload.email,
        college: window.APP_CONFIG.UNIVERSITY,
        token:   session.getIdToken().getJwtToken(),
        emailVerified: payload.email_verified,
      };
      _authReady = true;
      _onAuthStateChange();
      resolve(_currentUser);
    });
  });
}

/* ─────────────────────────────────────────────────────
   SIGN UP
───────────────────────────────────────────────────── */

/**
 * Register a new user.
 * @param {object} opts  { name, email, password }
 * @returns {Promise<{success, message}>}
 */
function signUp({ name, email, password }) {
  // ── Demo mode ─────────────────────────────────────
  if (window.APP_CONFIG.DEMO_MODE) {
    return Promise.resolve({
      success: true,
      message: "Demo mode: sign-up simulated. Connect the backend for real auth.",
      needsVerification: false,
    });
  }

  if (!_initCognitoPool()) {
    return Promise.reject(new Error("Cognito SDK not loaded."));
  }

  return new Promise((resolve, reject) => {
    const attributeList = [
      new AmazonCognitoIdentity.CognitoUserAttribute({ Name: "name",  Value: name  }),
      new AmazonCognitoIdentity.CognitoUserAttribute({ Name: "email", Value: email }),
      // University is stored as a custom attribute
      new AmazonCognitoIdentity.CognitoUserAttribute({
        Name:  "custom:university",
        Value: window.APP_CONFIG.UNIVERSITY,
      }),
    ];

    _userPool.signUp(email, password, attributeList, null, (err, result) => {
      if (err) {
        reject(new Error(_friendlyAuthError(err)));
        return;
      }
      resolve({
        success:           true,
        needsVerification: !result.userConfirmed,
        message:           result.userConfirmed
          ? "Account created! You can sign in."
          : "Account created! Please check your email for a verification code.",
      });
    });
  });
}

/* ─────────────────────────────────────────────────────
   CONFIRM EMAIL  (after sign-up verification code)
───────────────────────────────────────────────────── */

function confirmSignUp({ email, code }) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return Promise.resolve({ success: true, message: "Demo: email confirmed." });
  }
  if (!_initCognitoPool()) return Promise.reject(new Error("Cognito SDK not loaded."));

  return new Promise((resolve, reject) => {
    const cognitoUser = new AmazonCognitoIdentity.CognitoUser({
      Username: email,
      Pool:     _userPool,
    });
    cognitoUser.confirmRegistration(code, true, (err) => {
      if (err) { reject(new Error(_friendlyAuthError(err))); return; }
      resolve({ success: true, message: "Email confirmed! You can now sign in." });
    });
  });
}

/* ─────────────────────────────────────────────────────
   SIGN IN
───────────────────────────────────────────────────── */

/**
 * @param {object} opts  { email, password }
 * @returns {Promise<{success, user}>}
 */
function signIn({ email, password }) {
  // ── Demo mode ─────────────────────────────────────
  if (window.APP_CONFIG.DEMO_MODE) {
    const stored = _lsGetProfile();
    _currentUser = {
      userId:  "demo-user",
      name:    stored ? stored.name : "Demo Student",
      email:   email || "demo@lpu.in",
      college: window.APP_CONFIG.UNIVERSITY,
      token:   "demo-token",
      isDemo:  true,
    };
    _authReady = true;
    _onAuthStateChange();
    return Promise.resolve({ success: true, user: _currentUser });
  }

  if (!_initCognitoPool()) return Promise.reject(new Error("Cognito SDK not loaded."));

  return new Promise((resolve, reject) => {
    const authDetails = new AmazonCognitoIdentity.AuthenticationDetails({
      Username: email,
      Password: password,
    });
    const cognitoUser = new AmazonCognitoIdentity.CognitoUser({
      Username: email,
      Pool:     _userPool,
    });

    cognitoUser.authenticateUser(authDetails, {
      onSuccess(session) {
        _cognitoUser = cognitoUser;
        const payload = _decodeJwt(session.getIdToken().getJwtToken());
        _currentUser = {
          userId:        payload.sub,
          name:          payload.name || payload["cognito:username"],
          email:         payload.email,
          college:       window.APP_CONFIG.UNIVERSITY,
          token:         session.getIdToken().getJwtToken(),
          emailVerified: payload.email_verified,
        };
        _onAuthStateChange();
        resolve({ success: true, user: _currentUser });
      },
      onFailure(err) {
        reject(new Error(_friendlyAuthError(err)));
      },
      newPasswordRequired() {
        reject(new Error("A new password is required. Please contact support."));
      },
    });
  });
}

/* ─────────────────────────────────────────────────────
   SIGN OUT
───────────────────────────────────────────────────── */

function signOut() {
  if (!window.APP_CONFIG.DEMO_MODE && _cognitoUser) {
    _cognitoUser.signOut();
  }
  _currentUser = null;
  _cognitoUser = null;
  _onAuthStateChange();
}

/* ─────────────────────────────────────────────────────
   FORGOT PASSWORD  /  RESET PASSWORD
───────────────────────────────────────────────────── */

function forgotPassword(email) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return Promise.resolve({ success: true, message: "Demo: reset code sent (simulated)." });
  }
  if (!_initCognitoPool()) return Promise.reject(new Error("Cognito SDK not loaded."));

  return new Promise((resolve, reject) => {
    const cognitoUser = new AmazonCognitoIdentity.CognitoUser({
      Username: email,
      Pool:     _userPool,
    });
    cognitoUser.forgotPassword({
      onSuccess()      { resolve({ success: true, message: "Reset code sent to your email." }); },
      onFailure(err)   { reject(new Error(_friendlyAuthError(err))); },
    });
  });
}

function confirmNewPassword({ email, code, newPassword }) {
  if (window.APP_CONFIG.DEMO_MODE) {
    return Promise.resolve({ success: true, message: "Demo: password reset simulated." });
  }
  if (!_initCognitoPool()) return Promise.reject(new Error("Cognito SDK not loaded."));

  return new Promise((resolve, reject) => {
    const cognitoUser = new AmazonCognitoIdentity.CognitoUser({
      Username: email,
      Pool:     _userPool,
    });
    cognitoUser.confirmPassword(code, newPassword, {
      onSuccess()    { resolve({ success: true, message: "Password reset successful." }); },
      onFailure(err) { reject(new Error(_friendlyAuthError(err))); },
    });
  });
}

/* ─────────────────────────────────────────────────────
   UPDATE USER ATTRIBUTES
───────────────────────────────────────────────────── */

function updateUserAttributes({ name }) {
  if (window.APP_CONFIG.DEMO_MODE) {
    _lsSaveProfile({ name, college: window.APP_CONFIG.UNIVERSITY });
    if (_currentUser) _currentUser.name = name;
    return Promise.resolve({ success: true });
  }
  if (!_cognitoUser) return Promise.reject(new Error("Not signed in."));

  return new Promise((resolve, reject) => {
    const attrs = [
      new AmazonCognitoIdentity.CognitoUserAttribute({ Name: "name", Value: name }),
    ];
    _cognitoUser.updateAttributes(attrs, (err) => {
      if (err) { reject(new Error(_friendlyAuthError(err))); return; }
      if (_currentUser) _currentUser.name = name;
      resolve({ success: true });
    });
  });
}

/* ─────────────────────────────────────────────────────
   AUTH STATE CHANGE HOOK
   Called whenever login/logout status changes.
   script.js listens to this via AUTH.onAuthChange(cb).
───────────────────────────────────────────────────── */

let _authChangeListeners = [];

function _onAuthStateChange() {
  _authChangeListeners.forEach(cb => {
    try { cb(_currentUser); } catch {}
  });
}

function onAuthChange(callback) {
  _authChangeListeners.push(callback);
}

/* ─────────────────────────────────────────────────────
   FRIENDLY ERROR MESSAGES
───────────────────────────────────────────────────── */

function _friendlyAuthError(err) {
  const map = {
    UserNotFoundException:            "No account found with that email address.",
    NotAuthorizedException:           "Incorrect email or password.",
    UserNotConfirmedException:        "Please verify your email before signing in.",
    UsernameExistsException:          "An account with that email already exists.",
    InvalidPasswordException:         "Password must be at least 8 characters with a number and uppercase letter.",
    CodeMismatchException:            "Verification code is incorrect. Please try again.",
    ExpiredCodeException:             "Verification code has expired. Please request a new one.",
    LimitExceededException:           "Too many attempts. Please wait a few minutes and try again.",
    InvalidParameterException:        "Please check your input and try again.",
    TooManyFailedAttemptsException:   "Too many failed attempts. Account temporarily locked.",
  };
  return map[err.code] || err.message || "An unexpected error occurred. Please try again.";
}

/* ─────────────────────────────────────────────────────
   DEMO-MODE localStorage HELPERS (keep them internal)
───────────────────────────────────────────────────── */

function _lsGetProfile() {
  try {
    const v = localStorage.getItem("campuskart_profile");
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}

function _lsSaveProfile(data) {
  try {
    localStorage.setItem("campuskart_profile", JSON.stringify(data));
  } catch {}
}

/* ─────────────────────────────────────────────────────
   PUBLIC API
───────────────────────────────────────────────────── */

window.AUTH = {
  restoreSession,
  signUp,
  confirmSignUp,
  signIn,
  signOut,
  forgotPassword,
  confirmNewPassword,
  updateUserAttributes,
  isAuthenticated,
  getCurrentUser,
  getIdToken,
  onAuthChange,
};
