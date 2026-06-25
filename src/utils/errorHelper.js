const AppError = require("../errors/AppError");
const logger = require("../logger");

function isAppError(err) {
  return err && err instanceof AppError;
}

/**
 * Convert any error to an AppError suitable for returning to clients.
 * - preserves AppError
 * - classifies DB/unknown errors as 500 with a safe message
 * - provides detailed error information in development mode
 */
function toAppError(err, { status = 500, message = "Internal server error", code = "UNEXPECTED_ERROR" } = {}) {
  if (isAppError(err)) return err;

  // Log full error for diagnostics (stack will be omitted from client response)
  const isDev = process.env.NODE_ENV !== 'production';
  const details = isDev ? {
    originalError: err?.message,
    type: err?.constructor?.name
  } : null;

  logger.error({ msg: message, original: err?.message, stack: err?.stack });

  return new AppError(status, message, code, details);
}

/**
 * Rethrow existing AppError or convert unknown error into AppError with provided message.
 * Use inside catch blocks: rethrowAsAppError(err, 'Failed to ...')
 */
function rethrowAsAppError(err, message, opts = {}) {
  if (isAppError(err)) throw err;
  const fullMessage = process.env.NODE_ENV === 'production' ? message : `${message}: ${err?.message || 'Unknown error'}`;
  throw toAppError(err, { status: opts.status || 500, message: fullMessage, code: opts.code || "ERROR" });
}

/**
 * Create an AppError for DB-specific failures.
 */
function dbError(message = "Database error", opts = {}) {
  return new AppError(opts.status || 500, message, opts.code || "DB_ERROR");
}

module.exports = { isAppError, toAppError, rethrowAsAppError, dbError };
