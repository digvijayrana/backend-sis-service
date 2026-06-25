class AppError extends Error {
  constructor(statusCode, message, code = "ERROR", details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      code: this.statusCode,
      error_code: this.code,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp
    };
  }
}

module.exports = AppError;
