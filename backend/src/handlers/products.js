/**
 * CampusKart — Products Lambda Handler  (src/handlers/products.js)
 * =================================================================
 * Handles all /products routes.
 * Public routes (GET list, GET by ID) need no auth token.
 * Write routes (POST, PUT, DELETE, PATCH status) require
 * a verified Cognito JWT via API Gateway authorizer.
 */

const { v4: uuidv4 }  = require("uuid");
const R               = require("../utils/responses");
const { handleError } = require("../utils/errors");
const { ForbiddenError, NotFoundError, ValidationError } = require("../utils/errors");
const V               = require("../middleware/validation");
const DB              = require("../services/dynamodb");
const S3              = require("../services/s3");

// ── Helper: get the authenticated user's ID from the JWT claims ──
// API Gateway injects the claims into event.requestContext.authorizer.jwt.claims
function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

// ── Helper: attach presigned view URLs to a listing ──────────────
async function withImageUrls(listing) {
  if (!listing)                        return listing;
  if (!listing.imageKeys?.length)      return { ...listing, imageUrls: [] };
  const imageUrls = await S3.generateViewUrls(listing.imageKeys);
  return { ...listing, imageUrls };
}

// ── Helper: strip private fields before sending to client ────────
function publicListing(listing) {
  if (!listing) return null;
  // Remove internal keys — imageKeys are replaced by imageUrls
  const { imageKeys, ...pub } = listing;   // eslint-disable-line no-unused-vars
  return pub;
}

/* ─────────────────────────────────────────────────────
   GET /products  — list / search  (PUBLIC)
───────────────────────────────────────────────────── */
async function getProductsHandler(event) {
  try {
    const qs      = event.queryStringParameters || {};
    const pageSize = Math.min(Number(qs.pageSize) || 20, 50);
    const lastKey  = qs.lastKey ? JSON.parse(decodeURIComponent(qs.lastKey)) : undefined;

    // Query DynamoDB — category filter uses the category GSI
    const result = await DB.queryActiveListings({
      category: qs.category || null,
      lastKey,
      pageSize,
    });

    // Apply additional client-side filters (condition, pickupLocation, price, search)
    // These are done in memory because DynamoDB FilterExpression doesn't use indexes
    // For production scale, use OpenSearch / ElasticSearch instead
    let items = result.items;

    if (qs.condition) {
      items = items.filter(p => p.condition === qs.condition);
    }
    if (qs.pickupLocation) {
      items = items.filter(p => p.pickupLocation === qs.pickupLocation);
    }
    if (qs.minPrice) {
      items = items.filter(p => p.price >= Number(qs.minPrice));
    }
    if (qs.maxPrice) {
      items = items.filter(p => p.price <= Number(qs.maxPrice));
    }
    if (qs.search) {
      const q = qs.search.toLowerCase();
      items = items.filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // Sort
    if (qs.sort === "price-asc")  items.sort((a, b) => a.price - b.price);
    if (qs.sort === "price-desc") items.sort((a, b) => b.price - a.price);
    if (qs.sort === "condition") {
      const order = { New: 0, "Like New": 1, Good: 2, Used: 3 };
      items.sort((a, b) => (order[a.condition] ?? 4) - (order[b.condition] ?? 4));
    }

    // Add presigned image URLs
    const withUrls = await Promise.all(items.map(withImageUrls));

    return R.ok({
      items:   withUrls.map(publicListing),
      total:   withUrls.length,
      lastKey: result.lastKey
                ? encodeURIComponent(JSON.stringify(result.lastKey))
                : null,
    });
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   GET /products/{listingId}  (PUBLIC)
───────────────────────────────────────────────────── */
async function getProductHandler(event) {
  try {
    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ValidationError("listingId is required.");

    const listing = await DB.getListingById(listingId);
    if (!listing || listing.status === "REMOVED") throw new NotFoundError("Listing not found.");

    // Attach image URLs
    const withUrls = await withImageUrls(listing);

    // Attach seller's public profile
    let sellerPublic = null;
    if (listing.sellerId) {
      const seller = await DB.getUserById(listing.sellerId);
      if (seller) {
        sellerPublic = {
          userId: seller.userId,
          name:   seller.name,
          college: seller.university || "Lovely Professional University (LPU)",
          // Count how many active listings this seller has
          // (simple — counts only by querying the GSI)
          listingCount: undefined,  // omit for now to keep response fast
        };
      }
    }

    return R.ok({ ...publicListing(withUrls), seller: sellerPublic });
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   POST /products  (AUTH required)
───────────────────────────────────────────────────── */
async function createProductHandler(event) {
  try {
    // SECURITY: always read sellerId from the verified JWT, never from the body
    const sellerId = getUserId(event);
    if (!sellerId) throw new ForbiddenError("Authentication required.");

    const data = V.validateCreateListing(event.body);

    const listing = {
      listingId:      uuidv4(),
      sellerId,                             // ← from JWT, not client input
      title:          data.title,
      description:    data.description,
      category:       data.category,
      condition:      data.condition,
      pickupLocation: data.pickupLocation,
      price:          data.price,
      originalPrice:  data.originalPrice,
      hostelDetails:  data.hostelDetails,
      imageKeys:      data.imageKeys,
      status:         "ACTIVE",
      featured:       false,
      createdAt:      new Date().toISOString(),
      updatedAt:      new Date().toISOString(),
    };

    await DB.createListing(listing);
    const withUrls = await withImageUrls(listing);
    return R.created(publicListing(withUrls), "Listing created.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   PUT /products/{listingId}  (AUTH + ownership)
───────────────────────────────────────────────────── */
async function updateProductHandler(event) {
  try {
    const sellerId  = getUserId(event);
    if (!sellerId) throw new ForbiddenError("Authentication required.");

    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ValidationError("listingId is required.");

    const existing = await DB.getListingById(listingId);
    if (!existing || existing.status === "REMOVED") throw new NotFoundError("Listing not found.");

    // SECURITY: only the owner can update
    if (existing.sellerId !== sellerId) throw new ForbiddenError("You can only edit your own listings.");

    const data    = V.validateUpdateListing(event.body);
    const updated = await DB.updateListing(listingId, { ...data, updatedAt: new Date().toISOString() });

    const withUrls = await withImageUrls(updated);
    return R.ok(publicListing(withUrls), "Listing updated.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   DELETE /products/{listingId}  (AUTH + ownership)
───────────────────────────────────────────────────── */
async function deleteProductHandler(event) {
  try {
    const sellerId  = getUserId(event);
    if (!sellerId) throw new ForbiddenError("Authentication required.");

    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ValidationError("listingId is required.");

    const existing = await DB.getListingById(listingId);
    if (!existing || existing.status === "REMOVED") throw new NotFoundError("Listing not found.");

    if (existing.sellerId !== sellerId) throw new ForbiddenError("You can only delete your own listings.");

    // Soft-delete: set status to REMOVED
    await DB.updateListing(listingId, {
      status:    "REMOVED",
      updatedAt: new Date().toISOString(),
    });

    return R.ok({ listingId }, "Listing removed.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   PATCH /products/{listingId}/status  (AUTH + ownership)
───────────────────────────────────────────────────── */
async function updateProductStatusHandler(event) {
  try {
    const sellerId  = getUserId(event);
    if (!sellerId) throw new ForbiddenError("Authentication required.");

    const listingId = event.pathParameters?.listingId;
    if (!listingId) throw new ValidationError("listingId is required.");

    const existing = await DB.getListingById(listingId);
    if (!existing || existing.status === "REMOVED") throw new NotFoundError("Listing not found.");

    if (existing.sellerId !== sellerId) throw new ForbiddenError("You can only update your own listings.");

    const newStatus = V.validateStatusUpdate(event.body, existing.status);
    const updated   = await DB.updateListing(listingId, {
      status:    newStatus,
      updatedAt: new Date().toISOString(),
    });

    return R.ok({ listingId, status: updated.status }, "Status updated.");
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = {
  getProductsHandler,
  getProductHandler,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
  updateProductStatusHandler,
};
