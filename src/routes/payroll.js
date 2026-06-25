const router = require("express").Router();

const payrollService = require("../services/payrollService");
const AppError = require("../utils/errorHelper");
const { getPagination } = require("../utils/pagination");

router.get("/runs", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        if (!tenantId) {
            throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID");
        }
        const { page, size, offset } = getPagination(req);
        const filters = { status: req.query.status, payrollMonth: req.query.payrollMonth, payrollYear: req.query.payrollYear };
        const result = await payrollService.getPayrollRuns(offset, size, filters, tenantId);
        res.json({ items: result.items, total: result.total, page, size });
    } catch (err) {
        next(err);
    }
});

router.post("/runs", async (req, res, next) => {
    try {
        const result = await payrollService.createPayrollRun(req.body);
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
});

router.get("/runs/:id", async (req, res, next) => {
    try {
        const result = await payrollService.getPayrollRunById(req.params.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.post("/runs/:id/approve", async (req, res, next) => {
    try {
        const result = await payrollService.approvePayrollRun(req.params.id, req.user?.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.post("/runs/:id/pay", async (req, res, next) => {
    try {
        const result = await payrollService.payPayrollRun(req.params.id, req.user?.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});


router.get("/pay-scales", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        if (!tenantId) {
            throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID");
        }
        const { page, size, offset } = getPagination(req);
        const filters = { search: req.query.search, isActive: req.query.isActive };
        const result = await payrollService.getPayScales(offset, size, filters, tenantId);
        res.json({ items: result.items, total: result.total, page, size });
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/finance/payroll/pay-scales/:id
 *
 * Purpose:
 * Fetch single pay scale details.
 *
 * Use Case:
 * Pay Scale Details Screen.
 */
router.get("/pay-scales/:id", async (req, res, next) => {
    try {
        const result = await payrollService.getPayScaleById(req.params.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.put("/pay-scales/:id", async (
    req,
    res,
    next
) => {

    try {

        const result =
            await payrollService
                .updatePayScale(
                    req.params.id,
                    req.body
                );

        res.json(result);

    } catch (err) {
        next(err);
    }
});

router.get("/staff", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        if (!tenantId) {
            throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID");
        }
        const { page, size, offset } = getPagination(req);
        const filters = { search: req.query.search };
        const result = await payrollService.getPayrollStaff(offset, size, filters, tenantId);
        res.json({ items: result.items, total: result.total, page, size });
    } catch (err) {
        next(err);
    }
});

router.get("/staff/:id", async (req, res, next) => {
    try {
        const result = await payrollService.getStaffById(req.params.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.get("/staff-salary-profiles/:staffId", async (req, res, next) => {
    try {
        const result = await payrollService.getSalaryProfile(req.params.staffId);
        res.json(result);
    } catch (err) {
        next(err);
    }
}
);

router.put("/staff-salary-profiles/:staffId", async (req, res, next) => {
    try {
        const result = await payrollService.updateSalaryProfile(req.params.staffId, req.body);
        res.json(result);
    } catch (err) {
        next(err);
    }
}
);

/**
 * Fetch payslips with filters.
 */
router.get("/payslips", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        if (!tenantId) {
            throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID");
        }
        const { page, size, offset } = getPagination(req);
        const filters = {
            staffId: req.query.staffId,
            payrollRunId: req.query.payrollRunId,
            paymentStatus: req.query.paymentStatus,
            search: req.query.search
        };
        const result = await payrollService.getPayslips(offset, size, filters, tenantId);
        res.json({ items: result.items, total: result.total, page, size });
    } catch (err) {
        next(err);
    }
});

/**
 * Fetch single payslip details.
 */
router.get("/payslips/:id", async (req, res, next) => {
    try {
        const result = await payrollService.getPayslipById(req.params.id);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.post("/pay-scales", async (req, res, next) => {
    try {
        const result = await payrollService.createPayScale(req.body);
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
});

module.exports = router;