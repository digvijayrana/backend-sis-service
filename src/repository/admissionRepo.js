const { query } = require("../config/db");

const create = async (admissionData) => {
  const result = await query(
    `INSERT INTO admissions
     (id, student_id, enrollment, guardians, documents, fees, status, created_at, updated_at)
     VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      admissionData.id,
      admissionData.studentId,
      JSON.stringify(admissionData.enrollment),
      JSON.stringify(admissionData.guardians),
      JSON.stringify(admissionData.documents),
      JSON.stringify(admissionData.fees),
      admissionData.status,
      admissionData.createdAt,
      admissionData.updatedAt
    ]
  );
  return result.rows[0];
};

module.exports = {
  create
};
