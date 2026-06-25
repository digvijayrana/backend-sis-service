const AppError = require("../errors/AppError");
const repo = require("../repository/classRepo");

async function getClasses() {
  const classes = await repo.list();
  return classes.map(c => formatClassResponse(c));
}

const formatClassResponse = (cls) => {
  return {
    id: cls.id,
    name: cls.name
  };
};


async function getStudentsByClassAndSection(classId, sectionId, tenantId) {
  try {
    const students = await repo.getStudentList(classId, sectionId, tenantId);
    return students
  } catch (error) {
    throw new AppError(500, "Failed to fetch students for the class and section: " + error.message);
  }
}

async function getSectionDetails(tenantId) {
  try {
    const details = await repo.getSectionDetails(tenantId);   
    return details;
  } catch (error) {
    throw new AppError(500, "Failed to fetch section details: " + error.message);
  }
}

module.exports = { getClasses, getStudentsByClassAndSection, getSectionDetails };


