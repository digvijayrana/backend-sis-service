const { query } = require("../config/db");
const { rethrowAsAppError } = require("../utils/errorHelper");

async function list() {
  try {
    return (await query(
      "SELECT id, name FROM classes ORDER BY created_at DESC"
    )).rows;
  } catch (error) {
    throw new Error("Failed to fetch classes: " + error.message);
  }
}

async function getStudentList(classId, sectionId, tenantId) {
  try {
    const result = await query(
      "SELECT * FROM students WHERE class_id = $1 AND section_id = $2 AND tenant_id = $3",
      [classId, sectionId, tenantId]
    );
    return result.rows;
  } catch (error) {
    throw new Error("Failed to fetch students for the class and section: " + error.message);
  }
}

async function getSectionDetails(tenantId) {
  try {
    const result = await query(
      `
      WITH student_strength AS (
        SELECT class_id, section_id, COUNT(id) AS total_students
        FROM students
        WHERE tenant_id = $1
        AND is_active = true
        AND deleted_at IS NULL
        GROUP BY class_id, section_id
      )

      SELECT
        c.name AS class_name,
        c.id AS class_id,
        sec.id AS section_id,
        sec.name AS section_name,
        ss.total_students,
        sf.name AS class_teacher

      FROM student_strength ss

      JOIN classes c
        ON c.id = ss.class_id
        AND c.tenant_id = $1

      JOIN sections sec
        ON sec.id = ss.section_id
        AND sec.tenant_id = $1

      LEFT JOIN section_teacher_mapping stm
        ON stm.class_id = ss.class_id
        AND stm.section_id = ss.section_id
        AND stm.is_class_teacher = true
        AND stm.tenant_id = $1

      LEFT JOIN staff sf
        ON sf.id = stm.staff_id
        AND sf.tenant_id = $1;
      `,
      [tenantId]
    );

    return result.rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to fetch section details");
  }
}

module.exports = { list, getStudentList, getSectionDetails };

