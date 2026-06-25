const repo = require("../repository/teacherRpo");


const assignTeacher = async (payload) => {
    return repo.assignTeacher(payload);
};

const getAssignments = async (tenantId) => {
    return repo.getAssignments(tenantId);
};

module.exports = {  
    assignTeacher,
    getAssignments
};