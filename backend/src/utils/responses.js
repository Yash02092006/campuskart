/**
 * CampusKart — HTTP Response Helpers  (src/utils/responses.js)
 * =============================================================
 * All Lambda functions return responses using these helpers.
 * This ensures every response has the same shape and correct
 * CORS headers.
 */

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

/**
 * Build CORS headers.
 * We always reflect back the allowed origin configured at deploy time.
 */
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin":  ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Content-Type":                 "application/json",
  };
}

/**
 * 200 OK
 * @param {any} data
 * @param {string} [message]
 */
function ok(data, message = "Success") {
  return {
    statusCode: 200,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: true, message, data }),
  };
}

/**
 * 201 Created
 */
function created(data, message = "Created") {
  return {
    statusCode: 201,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: true, message, data }),
  };
}

/**
 * 400 Bad Request
 */
function badRequest(message = "Invalid request") {
  return {
    statusCode: 400,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: false, message }),
  };
}

/**
 * 401 Unauthorized
 */
function unauthorized(message = "Authentication required") {
  return {
    statusCode: 401,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: false, message }),
  };
}

/**
 * 403 Forbidden
 */
function forbidden(message = "You do not have permission to do that") {
  return {
    statusCode: 403,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: false, message }),
  };
}

/**
 * 404 Not Found
 */
function notFound(message = "Resource not found") {
  return {
    statusCode: 404,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: false, message }),
  };
}

/**
 * 409 Conflict (e.g. duplicate wishlist entry)
 */
function conflict(message = "Conflict") {
  return {
    statusCode: 409,
    headers:    corsHeaders(),
    body:       JSON.stringify({ success: false, message }),
  };
}

/**
 * 500 Internal Server Error
 * NOTE: Never send err.message or stack traces to the client.
 */
function serverError(err, context = "") {
  // Log the full error to CloudWatch — safe and expected
  console.error(`[ServerError] ${context}`, err);
  return {
    statusCode: 500,
    headers:    corsHeaders(),
    body:       JSON.stringify({
      success: false,
      message: "An internal error occurred. Please try again later.",
    }),
  };
}

/**
 * Handle CORS preflight OPTIONS requests.
 */
function preflight() {
  return {
    statusCode: 200,
    headers:    corsHeaders(),
    body:       "",
  };
}

module.exports = { ok, created, badRequest, unauthorized, forbidden, notFound, conflict, serverError, preflight, corsHeaders };
