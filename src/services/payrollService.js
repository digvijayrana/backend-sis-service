const repo = require("../repository/payrollRepo");

const getPayrollRuns = async (offset, size, filters, tenantId) =>
    repo.getPayrollRuns(offset, size, filters, tenantId);

const createPayrollRun = async (payload) =>
    repo.createPayrollRun(payload);

const getPayrollRunById = async (id) =>
    repo.getPayrollRunById(id);

const approvePayrollRun = async (id, approvedBy) =>
    repo.approvePayrollRun(id, approvedBy);

const payPayrollRun = async (id, paidBy) =>
    repo.payPayrollRun(id, paidBy);

const getPayScales = async (offset, size, filters, tenantId) =>
    repo.getPayScales(offset, size, filters, tenantId);

const getPayScaleById = async (id) =>
    repo.getPayScaleById(id);

const updatePayScale = async (id, payload) =>
    repo.updatePayScale(id, payload);

const getPayrollStaff = async (offset, size, filters, tenantId) =>
    repo.getPayrollStaff(offset, size, filters, tenantId);

const getStaffById = async (id) =>
    repo.getStaffById(id);

const getSalaryProfile = async (staffId) =>
    repo.getSalaryProfile(staffId);

const updateSalaryProfile = async (staffId, payload) =>
    repo.updateSalaryProfile(staffId, payload);


const getPayslips = async (offset, size, filters, tenantId) =>
    repo.getPayslips(offset, size, filters, tenantId);

const getPayslipById = async (id) =>
    repo.getPayslipById(id);

const createPayScale = async (payload) =>
    repo.createPayScale(payload);



module.exports = {
    getPayrollRuns,
    createPayrollRun,
    getPayrollRunById,
    approvePayrollRun,
    payPayrollRun,
    getPayScales,
    getPayScaleById,
    updatePayScale,
    getPayrollStaff,
    getStaffById,
    getSalaryProfile,
    updateSalaryProfile,
    getPayslips,
    getPayslipById,
    createPayScale
};