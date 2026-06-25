const AppError = require("../errors/AppError.js");
const repo = require("../repository/studentdb.js");

const getStudents = async (offset, size, filters, tenantId) => {
    try {
        const result = await repo.findAll(offset, size, filters, tenantId);
        return {
            items: result.items,
            total: result.total
        };
    } catch (error) {
        throw error;
    }
};

const getStudentById = async (id) => {
  if (!id) {
    throw new AppError(400, "Student ID is required", "MISSING_ID");
  }
  
  const student = await repo.findById(id);
  if (!student) {
    throw new AppError(404, `Student with ID '${id}' not found`, "STUDENT_NOT_FOUND", {
      studentId: id,
      hint: "Please verify the student ID and try again"
    });
  }
  return student;
};

const createStudent = async (payload, context) => {
  const missingFields = [];
  
  if (!payload?.admissionNo) missingFields.push('admissionNo');
  if (!payload?.firstName) missingFields.push('firstName');
  
  if (missingFields.length > 0) {
    throw new AppError(400, `Missing required fields: ${missingFields.join(', ')}`, "VALIDATION_ERROR", {
      missingFields,
      example: {
        admissionNo: "ADM-001",
        firstName: "John",
        lastName: "Doe"
      }
    });
  }
  
  const exists = await repo.findByAdmission(payload.admissionNo);
  if (exists) {
    throw new AppError(409, `Admission '${payload.admissionNo}' already exists. Cannot create duplicate student record.`, "DUPLICATE_ADMISSION", {
      admissionNo: payload.admissionNo,
      hint: "Use a different admission number or update the existing student record"
    });
  }
  
  payload.tenantId = context?.tenantId;
  return await repo.create(payload.tenantId, payload);
};

const updateStudent = async (id, payload) => {
  if (!id) {
    throw new AppError(400, "Student ID is required", "MISSING_ID");
  }
  
  const student = await getStudentById(id);
  if (!student) {
    throw new AppError(404, `Student with ID '${id}' not found and cannot be updated`, "STUDENT_NOT_FOUND");
  }
  
  try {
    const updated = await repo.update(id, payload);
    return updated;
  } catch (error) {
    throw new AppError(500, "Failed to update student", "UPDATE_FAILED", {
      reason: error.message
    });
  }
};

const deleteStudent = async (id) => {
  if (!id) {
    throw new AppError(400, "Student ID is required for deletion", "MISSING_ID");
  }
  
  const student = await getStudentById(id);
  if (!student) {
    throw new AppError(404, `Student with ID '${id}' not found and cannot be deleted`, "STUDENT_NOT_FOUND");
  }
  
  try {
    return await repo.remove(id);
  } catch (error) {
    throw new AppError(500, "Failed to delete student", "DELETE_FAILED", {
      reason: error.message
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
