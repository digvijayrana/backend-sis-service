const jwt = require("jsonwebtoken");
const AppError = require("../errors/AppError");

module.exports = function auth(req, res, next) {
  try {
    const token = req.headers["authorization"]?.split(" ")[1];
    if (!token) throw new AppError(401, "Token Missing");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (err) {
    next(new AppError(401, "Invalid Token"));
  }
};
