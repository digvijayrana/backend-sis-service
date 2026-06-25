const AppError = require("../errors/AppError");
const repo = require("../repository/admissionRepo");
const { v4: uuidv4 } = require("uuid");

const createAdmission = async (admissionDraft) => {
  const { student, enrollment, guardians, documents, fees } = admissionDraft;

  if (!student || !student.id) {
    throw new AppError(400, "Student information is required");
  }

  const admissionId = uuidv4();
  const admissionData = {
    id: admissionId,
    studentId: student.id,
    enrollment: enrollment || {},
    guardians: guardians || [],
    documents: documents || [],
    fees: fees || {},
    status: "ACTIVE",
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await repo.create(admissionData);
  return result;
};

module.exports = {
  createAdmission
};
