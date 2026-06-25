const AppError = require("../errors/AppError");
const repo = require("../repository/sectionRepo");

async function getSections(classId) {
  const sections = await repo.listByClass(classId);
  return sections.map(s => formatSectionResponse(s));
}

const formatSectionResponse = (section) => {
  return {
    id: section.id,
    name: section.name,
    classId: section.class_id
  };
};

module.exports = {
  getSections
};

