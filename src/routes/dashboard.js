const router = require("express").Router();
const AppError = require("../errors/AppError");
const service = require("../services/dashboardService");

router.get("/stats", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        if (!tenantId) {
            throw new AppError(400, "Tenant ID is required", "MISSING_TENANT_ID")
        }
        const result = await service.getStats(tenantId);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/sis-dashboard/kpis
 */
router.get("/kpis", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        validateTenant(tenantId);
        const result = await service.getKpis(tenantId);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/sis-dashboard/enrollment-funnel
 */
router.get("/enrollment-funnel", async (req, res, next) => {
    try {

        const { tenantId } = req.query;
        validateTenant(tenantId);
        const result = await service.getEnrollmentFunnel( tenantId);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/sis-dashboard/class-distribution
 */
router.get("/class-distribution", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        validateTenant(tenantId);
        const result = await service.getClassDistribution(tenantId);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/sis-dashboard/activities
 */
router.get("/activities", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        validateTenant(tenantId);
        const result =  await service.getActivities(tenantId);
        res.json(result);
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/sis-dashboard/risk-alerts
 */
router.get("/risk-alerts", async (req, res, next) => {
    try {
        const { tenantId } = req.query;
        validateTenant(tenantId);
        const result = await service.getRiskAlerts(tenantId);
        res.json(result);

    } catch (err) {
        next(err);
    }
});

const validateTenant = (tenantId) => {
    if (!tenantId) {
        throw new AppError(
            400,
            "Tenant ID is required",
            "MISSING_TENANT_ID"
        );
    }
};

module.exports = router;

