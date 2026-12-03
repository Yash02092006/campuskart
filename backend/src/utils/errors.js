/**
 * CampusKart — Custom Error Classes  (src/utils/errors.js)
 * ==========================================================
 * Typed errors that handlers can throw.  The handler
 * wraps execution in try/catch and maps these to the
 * right HTTP response code.
 */

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name       = "AppError";
    this.statusCode = statusCode;
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
    this.name = "ValidationError";
  }
}

class AuthError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401);
    this.name = "AuthError";
  }
}

class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to do that") {
    super(message, 403);
    this.name = "ForbiddenError";
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

class ConflictError extends AppError {
  constructor(message = "Conflict") {
    super(message, 409);
    this.name = "ConflictError";
  }
}

/**
 * Map an AppError to an HTTP response object.
 * Re-use the response helpers from responses.js.
 */
function handleError(err, R) {
  if (err instanceof ValidationError) return R.badRequest(err.message);
  if (err instanceof AuthError)       return R.unauthorized(err.message);
  if (err instanceof ForbiddenError)  return R.forbidden(err.message);
  if (err instanceof NotFoundError)   return R.notFound(err.message);
  if (err instanceof ConflictError)   return R.conflict(err.message);
  return R.serverError(err);
}

module.exports = {
  AppError,
  ValidationError,
  AuthError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  handleError,
};
