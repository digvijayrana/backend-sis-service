const express = require("express");
const jwt = require("jsonwebtoken");
const AppError = require("../errors/AppError");
const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      const missingFields = [];
      if (!username) missingFields.push('username');
      if (!password) missingFields.push('password');
      
      throw new AppError(401, `Missing required fields: ${missingFields.join(', ')}`, "MISSING_CREDENTIALS", {
        required_fields: missingFields,
        example: {
          username: "admin",
          password: "your_password"
        }
      });
    }

    // TODO: Validate against actual user database
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign(
        { username, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );
      return res.json({ token });
    }

    throw new AppError(401, "Invalid username or password", "INVALID_CREDENTIALS", {
      hint: "Please check your credentials and try again"
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
