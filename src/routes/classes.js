const express = require("express");
const service = require("../services/classService");
const AppError = require("../errors/AppError");

const router = express.Router();

// GET /api/classes - List classes
router.get("/", async (req, res, next) => {
  try {
    const data = await service.getClasses();
    if (!data || data.length === 0) {
      return res.json({
        message: "No classes found",
        data: []
      });
    }
    res.json(data);
  } catch (err) { 
    next(err); 
  }
});

// GET /api/classes/:id - Get students by class ID and section ID 
router.get("/studentList", async (req, res, next) => {
  try {   
    const { classId, sectionId, tenantId } = req.query;
    const missingParams = [];
    
    if (!classId) missingParams.push('classId');
    if (!sectionId) missingParams.push('sectionId');
    if (!tenantId) missingParams.push('tenantId');
    
    if (missingParams.length > 0) {
      throw new AppError(400, `Missing required query parameters: ${missingParams.join(', ')}`, "MISSING_PARAMETERS", {
        required_parameters: missingParams,
        example: "?classId=762bd124-6a9b-4dfc-b835-9e42b94762d3&sectionId=5ed0ffd0-15bd-4458-8b4a-37d3f5234e84&tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
      });
    }
    
    const data = await service.getStudentsByClassAndSection(classId, sectionId, tenantId);
    res.json(data);
  } catch (err) { next(err); }
});

router.get("/sectionDetails", async (req, res, next) => {
  try {   
    const { tenantId } = req.query;
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required as a query parameter", "MISSING_TENANT_ID", {
        required_parameter: "tenantId",
        where: "query string",
        example: "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
      });
    } 
    const data = await service.getSectionDetails(tenantId);
    res.json(data);
  } catch (err) { next(err); }  
});


module.exports = router;
