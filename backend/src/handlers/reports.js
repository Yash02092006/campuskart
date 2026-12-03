/**
 * CampusKart — Reports Handler  (src/handlers/reports.js)
 * =========================================================
 * Student route:   POST /reports          (authenticated)
 * Admin routes:    GET /admin/reports      (admin group only)
 *                  PATCH /admin/reports/:id (admin group only)
 *
 * Admin verification is done server-side by checking the
 * Cognito group claim in the JWT — NEVER trust a frontend flag.
 */

const { v4: uuidv4 }  = require("uuid");
const R               = require("../utils/responses");
const { handleError, ForbiddenError, NotFoundError, ValidationError } = require("../utils/errors");
const V               = require("../middleware/validation");
const DB              = require("../services/dynamodb");

function getUserId(event) {
  return event?.requestContext?.authorizer?.jwt?.claims?.sub || null;
}

/**
 * Check whether the JWT claims include the "admins" Cognito group.
 * Cognito puts groups in the "cognito:groups" claim as an array.
 */
function isAdmin(event) {
  const claims = event?.requestContext?.authorizer?.jwt?.claims || {};
  const groups = claims["cognito:groups"] || [];
  // The claim can be a string or an array depending on the SDK version
  if (typeof groups === "string") return groups.split(",").includes("admins");
  return Array.isArray(groups) && groups.includes("admins");
}

/* ─────────────────────────────────────────────────────
   POST /reports  (authenticated student)
───────────────────────────────────────────────────── */
async function submitReportHandler(event) {
  try {
    const reporterId = getUserId(event);
    if (!reporterId) throw new ForbiddenError("Authentication required.");

    const data = V.validateReport(event.body);

    // Check the listing exists
    const listing = await DB.getListingById(data.listingId);
    if (!listing || listing.status === "REMOVED") {
      throw new NotFoundError("Listing not found.");
    }

    // Business rule: prevent self-reporting (optional — remove if needed)
    // if (listing.sellerId === reporterId) {
    //   throw new ForbiddenError("You cannot report your own listing.");
    // }

    const report = {
      reportId:    uuidv4(),
      reporterId,                 // from JWT
      listingId:   data.listingId,
      reason:      data.reason,
      description: data.description,
      status:      "PENDING",
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
    };

    await DB.createReport(report);
    return R.created({ reportId: report.reportId }, "Report submitted.");
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   GET /admin/reports  (admin only)
───────────────────────────────────────────────────── */
async function getAdminReportsHandler(event) {
  try {
    // SECURITY: verify admin group server-side
    if (!isAdmin(event)) throw new ForbiddenError("Admin access required.");

    const qs       = event.queryStringParameters || {};
    const status   = qs.status || "PENDING";
    const pageSize = Math.min(Number(qs.pageSize) || 50, 100);
    const lastKey  = qs.lastKey ? JSON.parse(decodeURIComponent(qs.lastKey)) : undefined;

    // Validate status is a known value
    const VALID = ["PENDING", "REVIEWED", "RESOLVED", "REJECTED"];
    if (!VALID.includes(status)) throw new ValidationError(`status must be one of: ${VALID.join(", ")}`);

    const result = await DB.queryReportsByStatus(status, { pageSize, lastKey });

    return R.ok({
      items:   result.items,
      total:   result.count,
      lastKey: result.lastKey
                ? encodeURIComponent(JSON.stringify(result.lastKey))
                : null,
    });
  } catch (err) {
    return handleError(err, R);
  }
}

/* ─────────────────────────────────────────────────────
   PATCH /admin/reports/{reportId}  (admin only)
───────────────────────────────────────────────────── */
async function updateReportStatusHandler(event) {
  try {
    if (!isAdmin(event)) throw new ForbiddenError("Admin access required.");

    const reportId = event.pathParameters?.reportId;
    if (!reportId) throw new ValidationError("reportId is required.");

    const existing = await DB.getReportById(reportId);
    if (!existing) throw new NotFoundError("Report not found.");

    const { status } = V.validateReportStatusUpdate(event.body);
    const updated    = await DB.updateReport(reportId, {
      status,
      updatedAt: new Date().toISOString(),
    });

    return R.ok(updated, "Report status updated.");
  } catch (err) {
    return handleError(err, R);
  }
}

module.exports = { submitReportHandler, getAdminReportsHandler, updateReportStatusHandler };
