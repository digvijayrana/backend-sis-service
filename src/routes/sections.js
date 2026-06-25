const express = require("express");
const service = require("../services/sectionService");

const router = express.Router();

// GET /api/sections - List sections, optionally filter by classId
router.get("/", async (req, res, next) => {
  try {
    const { classId } = req.query;
    const data = await service.getSections(classId);
    
    if (!data || data.length === 0) {
      return res.json({
        message: classId ? `No sections found for class '${classId}'` : "No sections found",
        data: [],
        ...(classId && { filter: { classId } })
      });
    }
    
    res.json(data);
  } catch (err) { 
    next(err); 
  }
});

module.exports = router;
