const { query } = require("../config/db");

async function list(searchTerm) {
  try {
    const params = [];
    let sql = `
      SELECT 
        g.*,
        COALESCE(students.students_info, '[]') AS students
      FROM guardians g
      LEFT JOIN LATERAL (
        SELECT JSON_AGG(
                 JSON_BUILD_OBJECT(
                   'id', s.id, 
                   'admission_no', s.admission_no, 
                   'name', concat(s.first_name, ' ', s.last_name),
                   'className', c.name,
                   'sectionName', sec.name
                 )
               ) AS students_info
        FROM students s
        LEFT JOIN classes c ON s.class_id = c.id
        LEFT JOIN sections sec ON s.section_id = sec.id
        WHERE s.guardian_id = g.id
      ) students ON true
      WHERE 1=1
    `;

    // Search only in guardians table
    if (searchTerm) {
      params.push(
        `%${searchTerm}%`,
        `%${searchTerm}%`,
        `%${searchTerm}%`,
        `%${searchTerm}%`
      );

      sql += ` AND (
        g.first_name ILIKE $1
        OR g.last_name ILIKE $2
        OR g.mobile ILIKE $3
        OR g.email ILIKE $4
      )`;
    }

    sql += ` ORDER BY g.created_at DESC`;

    return (await query(sql, params)).rows;
  } catch (error) {
    throw new Error("Error fetching guardians: " + error.message);
  }
}

async function create(guardianData) {
  try {
    // Only include fields that are not undefined
    const keys = Object.keys(guardianData).filter(key => guardianData[key] !== undefined);
    const values = keys.map(key => guardianData[key]);

    if (keys.length === 0) {
      throw new Error("No data provided to insert");
    }

    // Create placeholders for parameterized query
    const placeholders = keys.map((_, idx) => `$${idx + 1}`);

    // Build the SQL dynamically
    const sql = `
      INSERT INTO guardians (${keys.join(", ")}, created_at, updated_at)
      VALUES (${placeholders.join(", ")}, NOW(), NOW())
      RETURNING *
    `;

    const result = await query(sql, values);
    return result.rows[0];
  } catch (error) {
    throw new Error("Error creating guardian: " + error.message);
  }
}

async function getById(id) {
  try {
    const sql = `select id,concat(first_name, ' ', last_name)  as name, is_primary as isPrimary, email,pickup_allowed as pickupAllowed, fee_responsible as feeResponsible,academic_responsible as academicResponsible, mobile, relationship from guardians where id = $1`;
    const result = await query(sql, [id]);
    if (result.rows.length === 0) {
      throw new Error("Guardian not found");
    }
    const guardianId = result.rows[0].id;
    const studentsSql = `
      SELECT 
        s.id, 
        s.admission_no AS admissionNo, 
        concat(s.first_name, ' ', s.last_name) AS name,
        c.name AS className,
        sec.name AS sectionName
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      WHERE s.guardian_id = $1
    `;
    const studentsResult = await query(studentsSql, [guardianId]);
    result.rows[0].students = studentsResult.rows;
    return result.rows[0];
  } catch (error) {
    throw new Error("Error fetching guardian: " + error.message);
  } 
}

module.exports = { list, create, getById };
