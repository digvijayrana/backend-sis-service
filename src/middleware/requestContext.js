const logger = require("../logger");
const { HEADERS } = require("../constants");

module.exports = function requestContext(req, res, next) {
  req.context = {
    tenantId: req.headers[HEADERS.TENANT] || null
  };

  if (!req.context.tenantId) {
    return res.status(400).json({
      success: false,
      message: "Tenant Id Required"
    });
  }

  logger.info({
    msg: "REQUEST_RECEIVED",
    tenantId: req.context.tenantId,
    method: req.method,
    url: req.originalUrl
  });

  next();
};
