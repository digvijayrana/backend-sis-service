const express = require("express");
const service = require("../services/admissionService");
const auth = require("../middleware/auth");
const AppError = require("../errors/AppError");
const router = express.Router();

// POST /api/admissions - Submit admission (finalize applicant as admission)
router.post("/", auth, async (req, res, next) => {
  try {
    const admissionDraft = req.body;
    
    if (!admissionDraft || typeof admissionDraft !== 'object') {
      throw new AppError(400, "Request body is required and must be valid JSON", "INVALID_REQUEST_BODY");
    }
    
    const result = await service.createAdmission(admissionDraft);
    res.status(201).json({
      success: true,
      message: "Admission created successfully",
      admissionId: result.id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
