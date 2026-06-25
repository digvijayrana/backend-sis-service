const repo = require("../repository/dashboardRepo");

const getStats = async (tenantId) => {
    const result = await repo.getStats(tenantId);
    return result;
};



const getKpis = async (tenantId) => {
    return repo.getKpis(tenantId);
};

const getEnrollmentFunnel = async (tenantId) => {
    return repo.getEnrollmentFunnel(tenantId);
};

const getClassDistribution = async (tenantId) => {
    return repo.getClassDistribution(tenantId);
};

const getActivities = async (tenantId) => {
    return repo.getActivities(tenantId);
};

const getRiskAlerts = async (tenantId) => {
    return repo.getRiskAlerts(tenantId);
};

module.exports = {
    getKpis,
    getEnrollmentFunnel,
    getClassDistribution,
    getActivities,
    getRiskAlerts,
    getStats
};
