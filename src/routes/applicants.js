const express = require("express");
const service = require("../services/applicantService");
const { getPagination } = require("../utils/pagination");
const router = express.Router();
const AppError = require("../errors/AppError");

// GET /api/applicants - List applicants with pagination and filters
router.get("/", async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    
    if (!tenantId) {
      throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID", {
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
    
    const result = await service.getApplicants(offset, size, filters, tenantId);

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

// GET /api/applicants/:id - Get applicant by ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    
    if (!uuidRe.test(id)) {
      throw new AppError(400, `Invalid applicant ID format: '${id}'. Expected a valid UUID (e.g., 762bd124-6a9b-4dfc-b835-9e42b94762d3)`, "INVALID_APPLICANT_ID", {
        providedId: id,
        expectedFormat: "UUID v4",
        example: "762bd124-6a9b-4dfc-b835-9e42b94762d3"
      });
    }

    const data = await service.getApplicantById(id);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// POST /api/applicants - Create new applicant
router.post("/", async (req, res, next) => {
  try {
    const result = await service.createApplicant(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// PUT /api/applicants/:id - Update applicant
router.put("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(id)) {
      throw new AppError(400, "Invalid applicant id");
    }
    const data = await service.updateApplicant(id, req.body);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applicants/:id - Delete applicant
router.delete("/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(id)) {
      throw new AppError(400, "Invalid applicant id");
    }

    await service.deleteApplicant(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// POST /api/applicants/:id/documents - Upload document for applicant
router.post("/:id/documents", async (req, res, next) => {
  try {
    const { type } = req.body;
    // TODO: Handle file upload from multipart/form-data
    const document = await service.uploadDocument(req.params.id, type);
    res.json(document);
  } catch (err) {
    next(err);
  }
});


router.post("/admissionStatus", async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    if(!tenantId) {
      throw new AppError(400, "Tenant ID is required");
    }
    const admissionStatuses = await service.findAdmissionStatus(tenantId);
    res.json(admissionStatuses);
  } catch (err) {
    next(err);
  }
});




module.exports = router;
