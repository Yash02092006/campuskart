/**
 * CampusKart — Users Handler  (src/handlers/users.js)
 * =====================================================
 * GET  /users/me              — authenticated user's own profile
 * PUT  /users/me              — update own profile
 * GET  /users/{userId}/public — public seller profile
 *
 * NEVER return passwords, tokens, or private data.
 */

const R               = require("../utils/responses");
const { handleError, ForbiddenError, NotFoundError } = require("../utils/errors");
const V               = require("../middleware/validation");
const DB              = require("../services/dynamodb");

function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

function getUserEmail(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.email || null;
}

function getUserName(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.name || null;
}

/** Safe public profile — strips all private fields */
function publicProfile(user) {
  if (!user) return null;
  return {
    userId:             user.userId,
    name:               user.name,
    college:            user.university || "Lovely Professional University (LPU)",
    verificationStatus: user.verificationStatus || "email-verified",
    createdAt:          user.createdAt,
  };
}

/* ─────────────────────────────────────────────────────
   GET /users/me
───────────────────────────────────────────────────── */
async function getMyProfileHandler(event) {
  try {
    const userId = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    // The first time a user logs in the profile might not exist yet.
    // Auto-create it from the JWT claims (lazy provisioning).
    let user = await DB.getUserById(userId);
    if (!user) {
      user = {
        userId,
        name:               getUserName(event) || "LPU Student",
        email:              getUserEmail(event),
        university:         "Lovely Professional University (LPU)",
        verificationStatus: "email-verified",
        createdAt:          new Date().toISOString(),
        updatedAt:          new Date().toISOString(),
      };
      await DB.upsertUser(user);
    }

    // Return full profile to the authenticated user (excludes passwords — we don't store them)
    return R.ok({
      userId:             user.userId,
      name:               user.name,
      email:              user.email,
      college:            user.university,
      verificationStatus: user.verificationStatus,
      createdAt:          user.createdAt,
      updatedAt:          user.updatedAt,
    });
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   PUT /users/me
───────────────────────────────────────────────────── */
async function updateMyProfileHandler(event) {
  try {
    const userId = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    const data = V.validateProfileUpdate(event.body);

    // university is locked — prevent any update to it
    delete data.university;
    delete data.email;      // email cannot be changed here (Cognito owns it)

    const updated = await DB.updateUser(userId, {
      ...data,
      updatedAt: new Date().toISOString(),
    });

    return R.ok({
      userId:   updated.userId,
      name:     updated.name,
      college:  updated.university,
      updatedAt: updated.updatedAt,
    }, "Profile updated.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   GET /users/{userId}/public
───────────────────────────────────────────────────── */
async function getPublicProfileHandler(event) {
  try {
    const userId = event.pathParameters?.userId;
    if (!userId) throw new NotFoundError("userId is required.");

    const user = await DB.getUserById(userId);
    if (!user) throw new NotFoundError("User not found.");

    return R.ok(publicProfile(user));
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = { getMyProfileHandler, updateMyProfileHandler, getPublicProfileHandler };
