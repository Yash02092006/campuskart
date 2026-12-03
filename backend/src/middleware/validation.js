/**
 * CampusKart — Input Validation  (src/middleware/validation.js)
 * ==============================================================
 * Server-side validation helpers used by Lambda handlers.
 * Never trust data from the frontend.
 */

const { ValidationError } = require("../utils/errors");

// ─── Allowed values ───────────────────────────────────────────
const VALID_CATEGORIES = [
  "Books", "Electronics", "Stationery", "Furniture",
  "Sports", "Hostel Essentials", "Clothing", "Other",
];

const VALID_CONDITIONS = ["New", "Like New", "Good", "Used"];

const VALID_PICKUP_LOCATIONS = [
  "University Main Gate", "Academic Block", "Library Block",
  "Food Court", "Hostel", "Sports Complex", "Other",
];

const VALID_LISTING_STATUSES = ["ACTIVE", "RESERVED", "SOLD", "REMOVED"];

const VALID_REPORT_REASONS = [
  "misleading", "suspicious", "price", "inappropriate", "other",
];

const VALID_REPORT_STATUSES = ["PENDING", "REVIEWED", "RESOLVED", "REJECTED"];

// ─── Helpers ──────────────────────────────────────────────────

/**
 * Parse and validate the request body from a Lambda event.
 * API Gateway delivers the body as a JSON string.
 */
function parseBody(event) {
  if (!event.body) throw new ValidationError("Request body is required.");
  try {
    return typeof event.body === "string" ? JSON.parse(event.body) : event.body;
  } catch {
    throw new ValidationError("Invalid JSON in request body.");
  }
}

/**
 * Assert a field is a non-empty string under a character limit.
 */
function requireString(value, fieldName, maxLength = 500) {
  if (!value || typeof value !== "string" || value.trim() === "") {
    throw new ValidationError(`${fieldName} is required and must be a non-empty string.`);
  }
  if (value.trim().length > maxLength) {
    throw new ValidationError(`${fieldName} must not exceed ${maxLength} characters.`);
  }
  return value.trim();
}

/**
 * Assert a value is a positive number.
 */
function requirePositiveNumber(value, fieldName) {
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    throw new ValidationError(`${fieldName} must be a positive number.`);
  }
  return num;
}

/**
 * Assert a field's value is in an allowed list.
 */
function requireOneOf(value, fieldName, allowed) {
  if (!allowed.includes(value)) {
    throw new ValidationError(`${fieldName} must be one of: ${allowed.join(", ")}.`);
  }
  return value;
}

// ─── Domain validators ────────────────────────────────────────

/**
 * Validate a new product listing body.
 * Returns a clean, typed object — do NOT use the raw body after this.
 */
function validateCreateListing(body) {
  const data = parseBody({ body });

  return {
    title:           requireString(data.title,       "title",          80),
    description:     requireString(data.description, "description",   500),
    category:        requireOneOf(data.category,     "category",      VALID_CATEGORIES),
    condition:       requireOneOf(data.condition,    "condition",     VALID_CONDITIONS),
    pickupLocation:  requireOneOf(data.pickupLocation, "pickupLocation", VALID_PICKUP_LOCATIONS),
    price:           requirePositiveNumber(data.price, "price"),
    originalPrice:   data.originalPrice ? requirePositiveNumber(data.originalPrice, "originalPrice") : null,
    hostelDetails:   data.hostelDetails ? requireString(data.hostelDetails, "hostelDetails", 100) : null,
    imageKeys:       Array.isArray(data.imageKeys)
                       ? data.imageKeys.slice(0, 5)   // max 5 images
                       : [],
  };
}

/**
 * Validate an update listing body (all fields optional).
 */
function validateUpdateListing(body) {
  const data = parseBody({ body });
  const result = {};

  if (data.title !== undefined)         result.title         = requireString(data.title, "title", 80);
  if (data.description !== undefined)   result.description   = requireString(data.description, "description", 500);
  if (data.category !== undefined)      result.category      = requireOneOf(data.category, "category", VALID_CATEGORIES);
  if (data.condition !== undefined)     result.condition     = requireOneOf(data.condition, "condition", VALID_CONDITIONS);
  if (data.pickupLocation !== undefined) result.pickupLocation = requireOneOf(data.pickupLocation, "pickupLocation", VALID_PICKUP_LOCATIONS);
  if (data.price !== undefined)         result.price         = requirePositiveNumber(data.price, "price");
  if (data.originalPrice !== undefined) result.originalPrice = data.originalPrice ? requirePositiveNumber(data.originalPrice, "originalPrice") : null;
  if (data.hostelDetails !== undefined) result.hostelDetails = data.hostelDetails ? requireString(data.hostelDetails, "hostelDetails", 100) : null;
  if (data.imageKeys !== undefined)     result.imageKeys     = Array.isArray(data.imageKeys) ? data.imageKeys.slice(0, 5) : [];

  if (Object.keys(result).length === 0) {
    throw new ValidationError("No valid fields provided for update.");
  }
  return result;
}

/**
 * Validate a status transition request.
 * Allowed seller transitions: ACTIVE → RESERVED | SOLD
 */
function validateStatusUpdate(body, currentStatus) {
  const data = parseBody({ body });
  const newStatus = requireOneOf(data.status, "status", ["RESERVED", "SOLD", "ACTIVE"]);

  // Business rule: a REMOVED listing cannot be reactivated
  if (currentStatus === "REMOVED") {
    throw new ValidationError("A removed listing cannot have its status changed.");
  }
  return newStatus;
}

/**
 * Validate a report submission.
 */
function validateReport(body) {
  const data = parseBody({ body });
  return {
    listingId:   requireString(data.listingId,  "listingId",   100),
    reason:      requireOneOf(data.reason,       "reason",      VALID_REPORT_REASONS),
    description: data.description
                   ? requireString(data.description, "description", 300)
                   : "",
  };
}

/**
 * Validate an admin report status update.
 */
function validateReportStatusUpdate(body) {
  const data = parseBody({ body });
  return {
    status: requireOneOf(data.status, "status", VALID_REPORT_STATUSES),
  };
}

/**
 * Validate an upload request (file metadata before generating presigned URL).
 */
function validateUploadRequest(body) {
  const data = parseBody({ body });

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(data.contentType)) {
    throw new ValidationError("Only JPEG, PNG and WebP images are allowed.");
  }

  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (!data.fileSizeBytes || Number(data.fileSizeBytes) > maxBytes) {
    throw new ValidationError("Image must be smaller than 5 MB.");
  }

  if (!data.fileName || typeof data.fileName !== "string") {
    throw new ValidationError("fileName is required.");
  }

  return {
    fileName:      data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_"), // sanitise filename
    contentType:   data.contentType,
    fileSizeBytes: Number(data.fileSizeBytes),
  };
}

/**
 * Validate a profile update body.
 */
function validateProfileUpdate(body) {
  const data = parseBody({ body });
  const result = {};
  if (data.name !== undefined) result.name = requireString(data.name, "name", 100);
  if (Object.keys(result).length === 0) throw new ValidationError("No valid fields to update.");
  return result;
}

/**
 * Validate AI assistant request body.
 */
function validateAiRequest(body) {
  const data = parseBody({ body });
  return {
    title:         requireString(data.title,    "title",    80),
    category:      requireOneOf(data.category,  "category", VALID_CATEGORIES),
    condition:     requireOneOf(data.condition, "condition", VALID_CONDITIONS),
    originalPrice: data.originalPrice ? requirePositiveNumber(data.originalPrice, "originalPrice") : null,
  };
}

module.exports = {
  parseBody,
  requireString,
  requirePositiveNumber,
  requireOneOf,
  validateCreateListing,
  validateUpdateListing,
  validateStatusUpdate,
  validateReport,
  validateReportStatusUpdate,
  validateUploadRequest,
  validateProfileUpdate,
  validateAiRequest,
  VALID_CATEGORIES,
  VALID_CONDITIONS,
  VALID_PICKUP_LOCATIONS,
  VALID_LISTING_STATUSES,
  VALID_REPORT_REASONS,
};
