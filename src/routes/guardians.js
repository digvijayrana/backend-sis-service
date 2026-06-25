const express = require("express");
const service = require("../services/guardianService");
const AppError = require("../errors/AppError");

const router = express.Router();

// GET /api/guardians - Search or list guardians
router.get("/", async (req,res,next)=>{
  try {
    const { q } = req.query;
    const data = await service.getGuardians(q);
    res.json(data);
  } catch(err){ next(err); }
});

// POST /api/guardians - Create guardian
router.post("/", async (req, res, next) => {
  try {
    const { name, phone, email } = req.body;
    const missingFields = [];
    
    if (!name) missingFields.push('name');
    if (!phone) missingFields.push('phone');
    if (!email) missingFields.push('email');
    
    if (missingFields.length > 0) {
      throw new AppError(400, `Missing required fields: ${missingFields.join(', ')}`, "VALIDATION_ERROR", {
        missingFields,
        example: {
          name: "John Doe",
          phone: "9876543210",
          email: "john@example.com"
        }
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError(400, `Invalid email format: '${email}'`, "INVALID_EMAIL", {
        providedEmail: email,
        expectedFormat: "valid@example.com"
      });
    }
    
    const result = await service.createGuardian(req.body);
    res.status(201).json(result);
  } catch(err) { next(err); }
});

// GET /api/guardians/:id - Get guardian by ID
router.get("/:id", async (req, res, next) => {
  try { 
    const { id } = req.params;
    
    if (!id) {
      throw new AppError(400, "Guardian ID is required in the URL path", "MISSING_GUARDIAN_ID", {
        example: "/api/guardians/a342b0a6-68e6-40a2-9fbe-3f9c864dd836"
      });
    }
    
    const result = await service.getGuardianById(id);
    
    if (!result) {
      throw new AppError(404, `Guardian with ID '${id}' not found`, "GUARDIAN_NOT_FOUND", {
        guardianId: id,
        hint: "Please verify the guardian ID and try again"
      });
    }
    
    res.json(result);
  } catch(err){ next(err); }
});

module.exports = router;
