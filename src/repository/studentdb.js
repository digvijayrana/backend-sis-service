const { query } = require("../config/db");

const findAll = async (offset, size, filters, tenantId, logger = console) => {
  try {
    const params = [];
    let idx = 1;

    let where = `WHERE s.deleted_at IS NULL`;

    // ✅ Tenant filter
    if (tenantId) {
      where += ` AND s.tenant_id = $${idx++}`;
      params.push(tenantId);
    }

    // ✅ Status filter
    if (filters.status) {
      where += ` AND s.status = $${idx++}`;
      params.push(filters.status);
    } else {
      where += ` AND s.status IN ('ACTIVE','INACTIVE','ALUMNI')`;
    }

     where += ` AND s.admission_status = 'APPROVED'`;

    // ✅ Academic Year
    if (filters.academicYear) {
      where += ` AND s.academic_year = $${idx++}`;
      params.push(filters.academicYear);
    }

    // ✅ Class filter (still works without JOIN)
    if (filters.classId) {
      where += ` AND s.class_id = $${idx++}`;
      params.push(filters.classId);
    }

    // ✅ Section filter
    if (filters.sectionId) {
      where += ` AND s.section_id = $${idx++}`;
      params.push(filters.sectionId);
    }

    // ✅ Search (student + guardian)
    if (filters.search) {
      where += `
        AND (
          s.first_name ILIKE $${idx}
          OR s.last_name ILIKE $${idx}
          OR s.admission_no ILIKE $${idx}
          OR concat(g.first_name, ' ', g.last_name) ILIKE $${idx}
          OR g.mobile ILIKE $${idx}
        )
      `;
      params.push(`%${filters.search}%`);
      idx++;
    }

    // ✅ FINAL QUERY (ONLY guardian join)
    const sql = `
      SELECT 
        s.id,
        s.admission_no,
        s.first_name,
        s.last_name,
        s.status,
        s.created_at,

        s.class_id,
        s.section_id,

        concat(g.first_name, ' ', g.last_name) AS guardian_name,
        g.mobile AS guardian_phone,

        COUNT(*) OVER() AS total_count

      FROM students s
      LEFT JOIN guardians g ON g.id = s.guardian_id

      ${where}

      ORDER BY s.created_at DESC
      LIMIT $${idx++} OFFSET $${idx}
    `;

    params.push(size, offset);

    const result = await query(sql, params);

    const total =
      result.rows.length > 0
        ? parseInt(result.rows[0].total_count, 10)
        : 0;

    return {
      items: result.rows,
      total,
      page: Math.floor(offset / size) + 1,
      pageSize: size,
      totalPages: Math.ceil(total / size)
    };

  } catch (error) {
    rethrowAsAppError(error, "Failed to fetch students");
  }
};

const findById = async (id) => {
  const result = await query("SELECT * FROM students WHERE id=$1", [id]);
  return result.rows[0];
};

const findByAdmission = async (adm) => {
  const result = await query(
    "SELECT * FROM students WHERE admission_no=$1",
    [adm]
  );
  return result.rows[0];
};

const create = async (tenantId, dto) => {
  try {
    const result = await query(
      `INSERT INTO students
       (tenant_id,admission_no,first_name,last_name,dob,gender,class_id,guardian_id,address,section_id)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        tenantId,
        dto.admissionNo,
        dto.firstName,
        dto.lastName,
        dto.dob,
        dto.gender,
        dto.classId,
        dto.guardianId,
        dto.address,
        dto.sectionId
      ]
    );
    return result.rows[0];
  } catch (error) {
    const { rethrowAsAppError } = require("../utils/errorHelper");
    rethrowAsAppError(error, "Failed to create student");
  }
} 

const update = async (id, data) => {
  const fieldMap = {
    admissionNo: "admission_no",
    firstName: "first_name",
    lastName: "last_name",
    dob: "dob",
    gender: "gender",
    classId: "class_id",
    sectionId: "section_id",
    status: "status",
    address: "address",
    guardianId: "guardian_id"
  };

  const sets = [];
  const params = [];
  let idx = 1;

  Object.entries(fieldMap).forEach(([payloadKey, column]) => {
    if (data[payloadKey] !== undefined) {
      sets.push(`${column}=$${idx++}`);
      params.push(data[payloadKey]);
    }
  });

  if (!sets.length) {
    return findById(id);
  }

  sets.push("updated_at=now()");
  params.push(id);

  const result = await query(
    `UPDATE students SET ${sets.join(", ")} WHERE id=$${idx} RETURNING *`,
    params
  );
  return result.rows[0];
};

const remove = async (id) => {
  const result = await query(
    "DELETE FROM students WHERE id=$1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  findAll,
  findById,
  findByAdmission,
  create,
  update,
  remove,
};
