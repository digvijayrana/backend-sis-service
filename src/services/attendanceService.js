const repo = require("../repository/attendanceRepo");

const saveAttendance = async (payload) => {
    return repo.saveAttendance(payload);
};

const getAttendance = async (offset, size, filters, tenantId) => {
    return repo.getAttendance(offset, size, filters, tenantId);
};

module.exports = {
    saveAttendance,
    getAttendance
};