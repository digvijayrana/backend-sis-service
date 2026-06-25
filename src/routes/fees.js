const express = require("express");
const service = require("../services/feeService");
const router = express.Router();

// GET /api/fees/plans - List fee plans
router.get("/plans", async (req, res, next) => {
  try {
    const data = await service.getFeePlans();
    if (!data || data.length === 0) {
      return res.json({
        message: "No fee plans found",
        data: []
      });
    }
    
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
