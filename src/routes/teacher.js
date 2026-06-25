const express = require("express");
const teacherService = require("../services/teacherService");
const router = express.Router();

// assign teacher to class section
router.post("/assign", async (req, res, next) => {
  try {
    const result = await teacherService.assignTeacher(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// get teacher assignments for a class section
router.get("/assignments", async (req, res, next) => {
  try {
    const result = await teacherService.getAssignments(req.query.tenantId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router