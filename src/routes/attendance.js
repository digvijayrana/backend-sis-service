// routes/attendance.js

const express = require("express");
const router = express.Router();
const attendanceService = require("../services/attendanceService");
const AppError = require("../errors/AppError");

/**
 * Save Attendance
 */
router.post("/", async (req, res, next) => {
    try {
        const { tenantId, studentId, attendanceDate, period, status, source, recordedBy, notes } = req.body;
        if (!tenantId || !studentId || !attendanceDate || !status) {
            throw new AppError(400, "Required fields missing", "VALIDATION_ERROR");
        }
        const result = await attendanceService.saveAttendance(req.body);
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * Attendance List
 */
router.get("/", async (req, res, next) => {
    try {
        const { page, size, offset } = getPagination(req);
        const filters = { studentId: req.query.studentId, attendanceDate: req.query.attendanceDate };
        const result = await attendanceService.getAttendance(offset, size, filters, req.query.tenantId);
        res.json({ items: result.items, total: result.total, page, size });
    } catch (err) {
        next(err);
    }
});

module.exports = router;