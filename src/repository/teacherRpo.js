const { query } = require("../config/db");

const assignTeacher = async (payload) => {
    const sql = `
        INSERT INTO section_teacher_mapping
        (
            tenant_id,
            class_id,
            section_id,
            staff_id,
            is_class_teacher
        )
        VALUES
        (
            $1,$2,$3,$4,$5
        )

        ON CONFLICT (section_id)

        DO UPDATE
        SET
            class_id = EXCLUDED.class_id,
            staff_id = EXCLUDED.staff_id,
            is_class_teacher = EXCLUDED.is_class_teacher,
            updated_at = NOW()

        RETURNING *
    `;

    const result = await query(
        sql,
        [
            payload.tenantId,
            payload.classId,
            payload.sectionId,
            payload.staffId,
            payload.isClassTeacher || false
        ]
    );

    return result.rows[0];
};


const getAssignments = async (tenantId) => {
    const sql = `SELECT
            stm.id,
            stm.class_id
            AS "classId",

            stm.section_id
            AS "sectionId",

            stm.staff_id
            AS "staffId",

            stm.is_class_teacher
            AS "isClassTeacher",

            s.name
            AS "teacherName",

            s.role

        FROM
        section_teacher_mapping stm

        INNER JOIN staff s
            ON s.id =
            stm.staff_id

        WHERE stm.tenant_id = $1

        ORDER BY s.name
    `;

    const result = await query(sql, [tenantId]);
    return result.rows;
};

module.exports = {
    assignTeacher,
    getAssignments
};