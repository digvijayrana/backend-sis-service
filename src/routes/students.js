const express = require("express");
const service = require("../services/studentService.js");
const { getPagination } = require("../utils/pagination");
const AppError = require("../errors/AppError.js");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required in query parameters", "MISSING_TENANT_ID", {
        required_parameter: "tenantId",
        where: "query string",
        example: "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
      });
    }
    
    const { page, size, offset } = getPagination(req);
    const { academicYear, class: className, status, search } = req.query;

    const filters = {
      academicYear,
      class: className,
      status,
      search,
      tenantId
    };
    
    const result = await service.getStudents(offset, size, filters, tenantId);

    res.json({
      items: result.items,
      total: result.total,
      page,
      size
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const data = await service.getStudentById(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = await service.createStudent(req.body, req.context);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const data = await service.updateStudent(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const data = await service.deleteStudent(req.params.id);
    res.json({ success: true, message: "Deleted", data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
