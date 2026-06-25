const { query } = require("../config/db");

const saveAttendance = async (payload) => {
    const sql = `INSERT INTO attendance
        ( tenant_id,student_id,attendance_date, period, status, source, recorded_by,recorded_at,notes)
        VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),$8)RETURNING *
    `;

    const result = await query(sql, [
        payload.tenantId,
        payload.studentId,
        payload.attendanceDate,
        payload.period,
        payload.status,
        payload.source,
        payload.recordedBy,
        payload.notes
    ]);

    return result.rows[0];
};

const getAttendance = async (offset, size, filters, tenantId) => {
    const params = [];
    let idx = 1;
    let where = ` WHERE tenant_id = $${idx++}`;
    params.push(tenantId);
    if (filters.studentId) {
        where += `AND student_id = $${idx++}`;
        params.push(filters.studentId);
    }
    if (filters.attendanceDate) {
        where += ` AND attendance_date = $${idx++}`;
        params.push(filters.attendanceDate);
    }
    const sql = `SELECT *, COUNT(*) OVER() AS total_count FROM attendance  ${where}  ORDER BY  attendance_date DESC LIMIT $${idx++}  OFFSET $${idx}`;
    params.push(size, offset);
    const result = await query(sql, params);
    return {
        items: result.rows,
        total: result.rows.length ? Number(result.rows[0].total_count) : 0
    };
};

module.exports = {
    saveAttendance,
    getAttendance
};