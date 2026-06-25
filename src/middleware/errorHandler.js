const logger = require("../logger.js");
const AppError = require("../errors/AppError");

function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV !== 'production';
  const status = err.statusCode || 500;
  const code = err.code || "UNEXPECTED_ERROR";

  // Parse database errors for better user feedback
  let userMessage = err.message || "Internal Server Error";
  let details = null;

  if (err.message && isDev) {
    // Database constraint errors
    if (err.message.includes('not-null constraint')) {
      const match = err.message.match(/column "([^"]+)"/);
      const columnName = match ? match[1] : 'unknown field';
      userMessage = `Missing required field: ${columnName}`;
      details = { field: columnName, reason: 'This field is required but was not provided' };
    }
    // Foreign key errors
    else if (err.message.includes('foreign key constraint')) {
      userMessage = 'Invalid reference: The referenced record does not exist';
      details = { reason: 'Make sure the referenced ID is valid and exists in the system' };
    }
    // Unique constraint errors
    else if (err.message.includes('unique constraint')) {
      const match = err.message.match(/Key.*=/);
      userMessage = 'Duplicate entry: This record already exists';
      details = { reason: 'Please use a unique value or update the existing record' };
    }
    // Database connection errors
    else if (err.message.includes('ECONNREFUSED') || err.message.includes('connect ECONNREFUSED')) {
      userMessage = 'Database connection failed';
      details = { reason: 'The database service is unavailable. Please try again later' };
    }
  }

  const response = {
    code: status,
    error_code: code,
    message: userMessage,
    ...(details && { details }),
    ...(isDev && { debug: {
      originalError: err.message,
      stack: err.stack
    }})
  };

  logger.error({
    msg: "REQUEST_FAILED",
    ...req?.context,
    method: req.method,
    path: req.originalUrl,
    status,
    errorCode: code,
    errorMessage: err.message,
    userMessage: userMessage,
    timestamp: new Date().toISOString()
  });

  return res.status(status).json(response);
}

module.exports = errorHandler;
