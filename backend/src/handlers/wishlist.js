/**
 * CampusKart — Wishlist Handler  (src/handlers/wishlist.js)
 * ===========================================================
 * All wishlist routes require authentication.
 * The wishlist always belongs to the JWT user — the userId
 * is NEVER read from the request body.
 */

const R               = require("../utils/responses");
const { handleError, ForbiddenError, NotFoundError, ConflictError } = require("../utils/errors");
const DB              = require("../services/dynamodb");
const S3              = require("../services/s3");

function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

/* ─────────────────────────────────────────────────────
   GET /wishlist
───────────────────────────────────────────────────── */
async function getWishlistHandler(event) {
  try {
    const userId = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    const { items: wishlistItems } = await DB.getUserWishlist(userId);

    // Fetch each listing and attach presigned image URLs
    const listings = await Promise.all(
      wishlistItems.map(async (w) => {
        const listing = await DB.getListingById(w.listingId);
        if (!listing || listing.status === "REMOVED") return null;
        const imageUrls = listing.imageKeys?.length
          ? await S3.generateViewUrls(listing.imageKeys)
          : [];
        const { imageKeys, ...pub } = listing;   // eslint-disable-line no-unused-vars
        return { ...pub, imageUrls, savedAt: w.createdAt };
      })
    );

    // Filter out nulls (listings that were removed after being wishlisted)
    const available = listings.filter(Boolean);

    return R.ok({ items: available, total: available.length });
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   POST /wishlist/{listingId}
───────────────────────────────────────────────────── */
async function addToWishlistHandler(event) {
  try {
    const userId    = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ForbiddenError("listingId is required.");

    // Check the listing exists
    const listing = await DB.getListingById(listingId);
    if (!listing || listing.status === "REMOVED") {
      throw new NotFoundError("Listing not found or no longer available.");
    }

    // Prevent duplicate entries
    const existing = await DB.getWishlistItem(userId, listingId);
    if (existing) throw new ConflictError("This item is already in your wishlist.");

    await DB.addWishlistItem(userId, listingId);
    return R.created({ userId, listingId }, "Added to wishlist.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   DELETE /wishlist/{listingId}
───────────────────────────────────────────────────── */
async function removeFromWishlistHandler(event) {
  try {
    const userId    = getUserId(event);
    if (!userId) throw new ForbiddenError("Authentication required.");

    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ForbiddenError("listingId is required.");

    await DB.removeWishlistItem(userId, listingId);
    return R.ok({ userId, listingId }, "Removed from wishlist.");
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = { getWishlistHandler, addToWishlistHandler, removeFromWishlistHandler };
