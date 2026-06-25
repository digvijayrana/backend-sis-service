const { query } = require("../config/db");

const getStats = async (tenantId) => {
    const sql = `   SELECT
            ( SELECT COUNT(*) FROM students WHERE tenant_id = $1) AS "totalStudents",
            ( SELECT COUNT(*) FROM staff WHERE tenant_id = $1 ) AS "totalStaff",
            ( SELECT COUNT(*) FROM guardians WHERE tenant_id = $1) AS "totalGuardians",
            (SELECT COUNT(*) FROM classes WHERE tenant_id = $1) AS "totalClasses",
            (SELECT COUNT(*) FROM sections WHERE tenant_id = $1) AS "totalSections",
            ( SELECT COUNT(*) FROM students WHERE tenant_id = $1 AND admission_status = 'APPROVED') AS "enrolledStudents"
    `;
    const result = await query(sql, [tenantId]);
    return result.rows[0];
};

const getKpis = async (tenantId) => {
    try {

        const sql = `
            SELECT

            (
                SELECT COUNT(*)
                FROM students
                WHERE tenant_id = $1
            ) students,

            (
                SELECT COUNT(*)
                FROM staff
                WHERE tenant_id = $1
            ) staff,

            (
                SELECT COUNT(*)
                FROM attendance
                WHERE tenant_id = $1
                AND attendance_date = CURRENT_DATE
                AND status = 'PRESENT'
            ) present_today
        `;

        const result =  await query(sql, [tenantId]);
        const row = result.rows[0];
        return [
            {
                key: "students",
                title: "Students",
                value: Number(row.students)
            },
            {
                key: "staff",
                title: "Staff",
                value: Number(row.staff)
            },
            {
                key: "presentToday",
                title: "Present Today",
                value: Number(row.present_today)
            }
        ];

    } catch (error) {
        rethrowAsAppError(
            error,
            "Failed to fetch KPI data"
        );
    }
};

const getEnrollmentFunnel = async (tenantId) => {
    try {

        const sql = `
            SELECT
                admission_status AS status,
                COUNT(*)::int AS count
            FROM students
            WHERE tenant_id = $1
            GROUP BY admission_status
        `;

        const result =
            await query(sql, [tenantId]);

        return result.rows;

    } catch (error) {
        rethrowAsAppError(
            error,
            "Failed to fetch enrollment funnel"
        );
    }
};


const getClassDistribution = async (tenantId) => {
    try {

        const sql = `
            SELECT
                c.id AS "classId",
                c.name AS "className",
                COUNT(s.id)::int AS "studentCount"

            FROM classes c

            LEFT JOIN students s
                ON s.class_id = c.id
            WHERE c.tenant_id = $1

            GROUP BY c.id,c.name
            ORDER BY c.name
        `;

        const result =
            await query(sql, [tenantId]);

        return result.rows;

    } catch (error) {
        rethrowAsAppError(
            error,
            "Failed to fetch class distribution"
        );
    }
};

const getActivities = async (tenantId) => {
    try {

        const sql = `
            SELECT
                id,
                action,
                object_table AS "entityType",
                object_id AS "entityId",
                created_at AS "createdAt"

            FROM audit_logs

            WHERE tenant_id = $1

            ORDER BY created_at DESC

            LIMIT 20
        `;

        const result =
            await query(sql, [tenantId]);

        return result.rows;

    } catch (error) {
        rethrowAsAppError(
            error,
            "Failed to fetch activities"
        );
    }
};

const getRiskAlerts = async (tenantId) => {
    try {

        const sql = `
            SELECT

                s.id AS "studentId",

                CONCAT(
                    s.first_name,
                    ' ',
                    s.last_name
                ) AS "studentName",

                COUNT(a.id)::int AS "absentDays"

            FROM students s

            JOIN attendance a
                ON a.student_id = s.id

            WHERE s.tenant_id = $1
              AND a.status = 'ABSENT'

            GROUP BY
                s.id,
                s.first_name,
                s.last_name

            HAVING COUNT(a.id) >= 3

            ORDER BY COUNT(a.id) DESC
        `;

        const result =
            await query(sql, [tenantId]);

        return result.rows;

    } catch (error) {
        rethrowAsAppError(
            error,
            "Failed to fetch risk alerts"
        );
    }
};

module.exports = {
    getStats,
    getKpis,
    getEnrollmentFunnel,
    getClassDistribution,
    getActivities,
    getRiskAlerts
};

