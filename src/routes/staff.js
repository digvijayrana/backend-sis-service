const express = require("express");
const service = require("../services/staffService");
const { getPagination } = require("../utils/pagination");
const AppError = require("../errors/AppError");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID", {
        required_parameter: "tenantId",
        where: "query string",
        example: "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9&page=1&size=10"
      });
    }
    
    const { page, size, offset } = getPagination(req);
    const data = await service.getStaff(tenantId, offset, size);
    res.json({success: true,tenantId: tenantId, page,size,data});
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID");
    }

    const data = await service.getStaffById(tenantId, req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { tenantId } = req.body;
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required in request body", "MISSING_TENANT_ID", {
        required_field: "tenantId",
        example: {
          tenantId: "2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9",
          name: "John Doe",
          role: "Teacher"
        }
      });
    }
    
    const result = await service.createStaff(tenantId, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { 
    next(err); 
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { tenantId } = req.body;
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required in request body", "MISSING_TENANT_ID");
    }

    const data = await service.updateStaff(tenantId, req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
