const { query } = require("../config/db");
const { docMap,STUDENT_FIELDS_KEYS } = require("../constants");
const { rethrowAsAppError } = require("../utils/errorHelper");
const {mapStudentProfile} = require("../utils/student.mapping");


const findAll = async (offset, size, filters, tenantId, logger = console) => {
    try {
        const params = [];
        let idx = 1;

        let where = `WHERE s.deleted_at IS NULL`;

        /* ================= TENANT ================= */
        if (tenantId) {
            where += ` AND s.tenant_id = $${idx++}`;
            params.push(tenantId);
        }

        /* ================= STATUS ================= */
        if (filters.admissionStatus) {
            // ✅ Specific filter
            where += ` AND s.admission_status = $${idx++}`;
            params.push(filters.admissionStatus);
        }
        // ✅ ELSE: DO NOT FILTER → return ALL statuses

        /* ================= ACADEMIC YEAR ================= */
        if (filters.academicYear) {
            where += ` AND s.academic_year = $${idx++}`;
            params.push(filters.academicYear);
        }

        /* ================= CLASS ================= */
        if (filters.classId) {
            where += ` AND s.class_id = $${idx++}`;
            params.push(filters.classId);
        }

        /* ================= SECTION ================= */
        if (filters.sectionId) {
            where += ` AND s.section_id = $${idx++}`;
            params.push(filters.sectionId);
        }

        /* ================= SEARCH ================= */
        if (filters.search) {
            where += `
        AND (
          s.first_name ILIKE $${idx}
          OR s.last_name ILIKE $${idx}
          OR s.admission_no ILIKE $${idx}
          OR g.first_name ILIKE $${idx}
          OR g.mobile ILIKE $${idx}
        )
      `;
            params.push(`%${filters.search}%`);
            idx++;
        }

        /* ================= QUERY ================= */
        const sql = `
  SELECT 
    s.id,
    s.admission_no AS "admissionNo",
    s.first_name AS "firstName",
    s.last_name AS "lastName",
    s.admission_status AS "admissionStatus",
    s.status,
    s.created_at AS "createdAt",

    s.class_id AS "classId",
    s.section_id AS "sectionId",

    g.first_name AS "guardianName",
    g.mobile AS "mobile",

    cls.name AS "className",
    sec.name AS "sectionName",

    COUNT(*) OVER() AS "totalCount"

  FROM students s
  LEFT JOIN guardians g ON g.id = s.guardian_id
  LEFT JOIN classes cls ON cls.id = s.class_id
  LEFT JOIN sections sec ON sec.id = s.section_id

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
            size,
            totalPages: Math.ceil(total / size),
        };
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch applicants");
    }
};

const findById = async (id) => {
    try {
        const result = await query(
            `
      SELECT 
        s.id,
        s.admission_no AS admission_number,
        s.dob AS date_of_birth,
        s.gender AS gender,
        s.address AS address,
        s.is_active AS is_active,
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS student_name,
        d.birthday_certificate_key AS birth_certificate,
        d.previous_marksheet_key AS previous_marksheet,
        d.student_aadhaar_key AS student_aadhaar,
        d.transfer_certificate_key AS transfer_certificate,
        d.transfer_certificate_key AS transfer_certificate,
        d.guardian_aadhaar_key AS guardian_aadhaar,
        d.caste_certificate_key AS caste_certificate,
        d.migration_certificate_key AS migration_certificate,
        d.student_photo_key AS student_photo,
        d.guardian_photo_key AS guardian_photo,
        d.medical_certificate_key AS medical_certificate,
        d.vaccination_card_key AS vaccination_card,
        sec.name AS section_name,
        cls.name AS class_name,
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS guardian_name,
        g.mobile AS guardian_phone,
        g.email AS guardian_email,
        g.address AS guardian_address,
        g.relationship AS guardian_relationship
      FROM students s
      LEFT JOIN student_documents d
        ON s.id = d.sid
      LEFT JOIN sections sec
        ON s.section_id = sec.id
      LEFT JOIN classes cls
        ON s.class_id = cls.id
      LEFT JOIN guardians g
        ON s.guardian_id = g.id
      WHERE s.id = $1 AND s.deleted_at IS NULL
      `,
            [id]
        );
        const resultData = result.rows[0];
        if (!resultData) {
            throw new AppError(404, "Applicant not found");
        }
        return mapStudentProfile(resultData);
    } catch (error) {
        throw error;
    }
};

const createStudent = async (applicantData) => {
    try {
        const {
            firstName, lastName, dob, gender, bloodGroup,
            classId, sectionId, guardianId, address, aadhaarNo, religion,
            category, motherTongue, academicYear, admissionType, admissionDate,
            rollNo, medium, house, tenantId, admissionNo
        } = applicantData;
        const { rows } = await query(`
      INSERT INTO students (
        first_name, last_name,
        dob, gender, blood_group, class_id, section_id,
        guardian_id, address, aadhaar_no, religion,
        category, mother_tongue, academic_year,
        admission_type, admission_date, roll_no,
        medium, house,tenant_id,admission_no
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
              $11,$12,$13,$14,$15,$16,$17,$18,$19 ,$20,$21)
      RETURNING id
    `, [
            firstName, lastName, dob, gender, bloodGroup,
            classId, sectionId, guardianId, address, aadhaarNo, religion,
            category, motherTongue, academicYear, admissionType, admissionDate,
            rollNo, medium, house, tenantId, admissionNo
        ]);

        return rows[0].id; // return the new student's ID
    } catch (error) {
        rethrowAsAppError(error, "Failed to create student");
    }
};


const addDocument = async (studentId, document) => {
    try {
        // Map uploaded files to their columns
        const docData = {};
        for (const key in docMap) {
            if (document[key]) docData[docMap[key]] = document[key];
        }

        if (Object.keys(docData).length === 0) return;

        // Build query dynamically
        const columns = ["sid", ...Object.keys(docData)];
        const values = [studentId, ...Object.values(docData)];
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
        const updateSet = Object.keys(docData).map(col => `${col} = EXCLUDED.${col}`).join(", ");
        const queryText = `
    INSERT INTO student_documents (${columns.join(", ")})
    VALUES (${placeholders})
    ON CONFLICT (sid) DO UPDATE SET ${updateSet}
  `;
        await query(queryText, values);
    } catch (error) {
        rethrowAsAppError(error, "Failed to add student document");
    }
};

const update = async (id, dto) => {
    try {
        if (!id) throw new AppError(400, "Applicant ID is required");

        const sets = [];
        const params = [];
        let idx = 1;

        // Fields that should not be updated manually
        const ignoredFields = ["updatedAt", "deletedAt", "id"];

        // 1. Handle JSON merge for 'extra' if present
        if (dto.extra) {
            sets.push(`extra = COALESCE(extra, '{}'::jsonb) || $${idx++}::jsonb`);
            params.push(JSON.stringify(dto.extra));
        }

        // 2. Handle other fields dynamically
        for (const [key, value] of Object.entries(dto)) {
            if (ignoredFields.includes(key) || value === undefined) continue;
            sets.push(`${key} = $${idx++}`);
            params.push(value);
        }

        // 3. Guard: nothing to update
        if (sets.length === 0) return null;

        // 4. Always update updated_at
        sets.push(`updated_at = now()`);

        // 5. Build SQL
        const sql = `UPDATE students SET ${sets.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING *`;
        params.push(id);
        const { rows } = await query(sql, params);
        return rows[0] || null;
    } catch (err) {
        rethrowAsAppError(err.message, "Failed to update applicant");
    }
};


/**
 * Soft-delete an applicant (transactional):
 * - prevent deletion when admissions exist
 * - archive related student_documents
 * - mark student as deleted (deleted_at/status)
 */
const delete_ = async (id) => {
    if (!id) {
        const AppError = require("../errors/AppError");
        throw new AppError(400, 'id is required', 'INVALID_ID');
    }

    await query('BEGIN');
    try {
        const found = await query('SELECT id FROM students WHERE id = $1 AND deleted_at IS NULL LIMIT 1', [id]);
        if (!found.rows.length) {
            await query('ROLLBACK');
            return null; // caller will translate to 404
        }

        const hasAdmission = await query('SELECT 1 FROM admissions WHERE student_id = $1 LIMIT 1', [id]);
        if (hasAdmission.rows.length) {
            await query('ROLLBACK');
            const { toAppError } = require("../utils/errorHelper");
            throw toAppError(new Error('has_admission'), { status: 400, message: 'Applicant has admissions and cannot be deleted', code: 'HAS_ADMISSIONS' });
        }

        await query(
            `UPDATE student_documents
       SET deleted_at = now(), status = 'ARCHIVED', updated_at = now()
       WHERE sid = $1::text AND deleted_at IS NULL`,
            [id]
        );

        const delRes = await query(
            `UPDATE students
       SET deleted_at = now(), status = 'DELETED', updated_at = now()
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id, first_name, last_name`,
            [id]
        );

        await query('COMMIT');
        return delRes.rows[0] || null;
    } catch (err) {
        await query('ROLLBACK');
        rethrowAsAppError(err, 'Failed to delete applicant');
    }
};

const createStudentRecord = async (applicantData) => {
    try {
        await query('BEGIN');
        const studentId = await createStudent(applicantData);
        await addDocument(studentId, applicantData.documents || {});
        await query('COMMIT');
        return { message: "Student record created successfully", studentId };
    } catch (error) {
        await query('ROLLBACK');
        rethrowAsAppError(error, "Failed to create student record");
    }
};

const getStudentDetails = async (id) => {
  try {
      if (!id) throw new AppError(400, "Student ID is required");
    const { rows } = await query(
      `SELECT * FROM students WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
    const student = rows[0] || null;
    if (!student) throw new AppError(404, "Student not found");
    return student;
  } catch (err) {
    throw err;
  }
};

const findAllAdmissionStatuses = async (tenantId) => {
    try {
        const { rows } = await query(
            `SELECT DISTINCT admission_status
      FROM students
      WHERE deleted_at IS NULL
      ${tenantId ? `AND tenant_id = $1` : ''}
      ORDER BY admission_status`, tenantId ? [tenantId] : []
        );
        return rows.map(r => r.status);
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch admission statuses");
    }
} 









module.exports = {
    findAll,
    findById,
    createStudentRecord,
    create: createStudent,
    update,
    delete: delete_,
    addDocument,
    getStudentDetails,
    findAllAdmissionStatuses
};
