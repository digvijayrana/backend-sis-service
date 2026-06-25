const { query } = require("../config/db");
const { rethrowAsAppError } = require("../utils/errorHelper");

const getPayrollRuns = async (offset, size, filters, tenantId) => {
    try {
        const params = [];
        let idx = 1;
        let where = `WHERE tenant_id = $${idx++} `;
        params.push(tenantId);
        if (filters.status) {
            where += `AND status = $${idx++}`;
            params.push(filters.status);
        }
        if (filters.payrollMonth) {
            where += `AND payroll_month = $${idx++}   `;
            params.push(filters.payrollMonth);
        }
        if (filters.payrollYear) {
            where += `AND payroll_year = $${idx++}  `;
            params.push(filters.payrollYear);
        }
        const sql = ` SELECT   *, COUNT(*) OVER() total_count FROM payroll_runs ${where} ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx} `;
        params.push(size, offset);
        const result = await query(sql, params);
        const total = result.rows.length > 0 ? Number(result.rows[0].total_count) : 0;
        return { items: result.rows, total };
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch payroll runs");
    }
};

const createPayrollRun = async (payloa) => {
    try {
        const sql = ` INSERT INTO payroll_runs( tenant_id, payroll_month, payroll_year, status, remarks,created_by)
            VALUES ($1, $2,$3,'DRAFT', $4,$5 ) RETURNING * `;
        const result = await query(sql, [payload.tenantId, payload.payrollMonth, payload.payrollYear, payload.remarks, payload.createdBy]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to create payroll run");
    }
};

const getPayrollRunById = async (id) => {
    try {
        const sql = ` SELECT *FROM payroll_runs WHERE id = $1`;
        const result = await query(sql, [id]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch payroll run");
    }
};

const approvePayrollRun = async (id, approvedBy) => {
    try {
        const sql = ` UPDATE payroll_runs SET status = 'APPROVED', approved_by = $2, approved_at = NOW(), updated_at = NOW() WHERE id = $1 RETURNING * `;
        const result = await query(sql, [id, approvedBy]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to approve payroll run");
    }
};

const payPayrollRun = async (id, paidBy) => {
    try {
        await query("BEGIN");
        await query(`UPDATE payroll_records SET payment_status='PAID',paid_at = NOW() WHERE payroll_run_id = $1`, [id]);
        const result = await query(` UPDATE payroll_runs SET status='PAID',paid_by=$2,paid_at=NOW(),updated_at=NOW() WHERE id=$1  RETURNING * `, [id, paidBy]);
        await query("COMMIT");
        return result.rows[0];
    } catch (error) {
        await query("ROLLBACK");
        rethrowAsAppError(error, "Failed to process payroll payment");
    }
};

const getPayScales = async (offset, size, filters, tenantId) => {
    try {
        const params = [];
        let idx = 1;
        let where = `  WHERE deleted_at IS NULL `;
        where += ` AND tenant_id = $${idx++}`;
        params.push(tenantId);
        if (filters.search) {
            where += ` AND ( name ILIKE $${idx} OR code ILIKE $${idx} )`;
            params.push(`%${filters.search}%`);
            idx++;
        }
        if (filters.isActive !== undefined) {
            where += `AND is_active = $${idx++}`;
            params.push(filters.isActive);
        }
        const sql = `SELECT *, COUNT(*) OVER() AS total_count FROM pay_scales ${where}  ORDER BY name LIMIT $${idx++} OFFSET $${idx}`;
        params.push(size, offset);
        const result = await query(sql, params);
        const total = result.rows.length > 0 ? Number(result.rows[0].total_count) : 0;
        return { items: result.rows, total };
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch pay scales");
    }
};

const getPayScaleById = async (id) => {
    try {
        const sql = ` SELECT id,tenant_id AS "tenantId", code,name, basic_salary AS "basicSalary", hra, transport_allowance AS "transportAllowance",
                 medical_allowance AS "medicalAllowance",
                special_allowance AS "specialAllowance",
                pf_percentage AS "pfPercentage",
                tax_percentage AS "taxPercentage",
                is_active AS "isActive",
                created_at AS "createdAt",
                updated_at AS "updatedAt"
               FROM pay_scales
               WHERE id = $1
        `;
        const result = await query(sql, [id]);
        return result.rows[0] || null;
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch pay scale");
    }
};

const getPayrollStaff = async (offset, size, filters, tenantId) => {
    try {
        const params = [];
        let idx = 1;
        let where = `  WHERE s.tenant_id = $${idx++} `;
        params.push(tenantId);
        if (filters.search) {
            where += `AND (s.name ILIKE $${idx} OR s.role ILIKE $${idx})`;
            params.push(`%${filters.search}%`);
            idx++;
        }
        const sql = `SELECT s.id,s.user_id AS "userId",s.name,s.role,ssp.basic_salary AS "basicSalary",ssp.hra, ps.name AS "payScale",
    COUNT(*) OVER() AS total_count FROM staff s LEFT JOIN staff_salary_profiles ssp ON ssp.staff_id = s.id LEFT JOIN pay_scales ps ON ps.id = ssp.pay_scale_id
   ${where} ORDER BY s.name LIMIT $${idx++} OFFSET $${idx} `;
        params.push(size, offset);
        const result = await query(sql, params);
        return { items: result.rows, total: result.rows.length > 0 ? Number(result.rows[0].total_count) : 0 };
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch staff");
    }
};

const getStaffById = async (id) => {
    try {
        const sql = ` SELECT s.id, s.tenant_id AS "tenantId", s.user_id AS "userId",s.name,s.role,
                ssp.id AS "salaryProfileId",
                ssp.basic_salary AS "basicSalary",
                ssp.hra,
                ssp.transport_allowance AS "transportAllowance",
                ssp.medical_allowance AS "medicalAllowance",
                ssp.special_allowance AS "specialAllowance",
                ssp.pf_percentage AS "pfPercentage",
                ssp.tax_percentage AS "taxPercentage",
                ps.id AS "payScaleId",
                ps.name AS "payScaleName"
               FROM staff s
               LEFT JOIN staff_salary_profiles ssp
                ON ssp.staff_id = s.id
                AND ssp.deleted_at IS NULL
            LEFT JOIN pay_scales ps
                ON ps.id = ssp.pay_scale_id
                AND ps.deleted_at IS NULL
            WHERE s.id = $1 `;
        const result = await query(sql, [id]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch staff");
    }
};

const getSalaryProfile = async (
    staffId
) => {

    try {

        const sql = `
            SELECT

                ssp.*,

                ps.name AS "payScaleName"

            FROM staff_salary_profiles ssp

            LEFT JOIN pay_scales ps
                ON ps.id =
                ssp.pay_scale_id

            WHERE ssp.staff_id = $1
        `;

        const result =
            await query(sql, [staffId]);

        return result.rows[0];

    } catch (error) {

        rethrowAsAppError(
            error,
            "Failed to fetch salary profile"
        );
    }
};

const updateSalaryProfile = async (
    staffId,
    payload
) => {

    try {

        const sql = `
            INSERT INTO
            staff_salary_profiles
            (
                tenant_id,
                staff_id,
                pay_scale_id,
                basic_salary,
                hra,
                transport_allowance,
                medical_allowance,
                special_allowance,
                pf_percentage,
                tax_percentage
            )
            VALUES
            (
                $1,$2,$3,$4,$5,
                $6,$7,$8,$9,$10
            )

            ON CONFLICT (staff_id)

            DO UPDATE SET

                pay_scale_id =
                EXCLUDED.pay_scale_id,

                basic_salary =
                EXCLUDED.basic_salary,

                hra =
                EXCLUDED.hra,

                transport_allowance =
                EXCLUDED.transport_allowance,

                medical_allowance =
                EXCLUDED.medical_allowance,

                special_allowance =
                EXCLUDED.special_allowance,

                pf_percentage =
                EXCLUDED.pf_percentage,

                tax_percentage =
                EXCLUDED.tax_percentage,

                updated_at = NOW()

            RETURNING *
        `;

        const result =
            await query(sql, [
                payload.tenantId,
                staffId,
                payload.payScaleId,
                payload.basicSalary,
                payload.hra,
                payload.transportAllowance,
                payload.medicalAllowance,
                payload.specialAllowance,
                payload.pfPercentage,
                payload.taxPercentage
            ]);

        return result.rows[0];

    } catch (error) {

        rethrowAsAppError(
            error,
            "Failed to update salary profile"
        );
    }
};


const getPayslips = async (offset, size, filters, tenantId) => {
    try {
        const params = [];
        let idx = 1;
        let where = ` WHERE pr.tenant_id = $${idx++}`;
        params.push(tenantId);

        if (filters.search) {
            where += `AND (s.name ILIKE $${idx} OR s.role ILIKE $${idx} )`;
            params.push(`%${filters.search}%`);
            idx++;
        }

        if (filters.staffId) {
            where += ` AND pr.staff_id = $${idx++}`;
            params.push(filters.staffId);
        }

        if (filters.payrollRunId) {
            where += ` AND pr.payroll_run_id = $${idx++}`;
            params.push(filters.payrollRunId);
        }

        if (filters.paymentStatus) {
            where += ` AND pr.payment_status = $${idx++}`;
            params.push(filters.paymentStatus);
        }
        const sql = `SELECT pr.id,pr.payroll_run_id AS "payrollRunId", pr.staff_id  AS "staffId", s.user_id AS "userId",
                     s.name AS "staffName",
                     pr.gross_salary AS "grossSalary",
                     pr.total_deductions  AS "totalDeductions",
                     pr.net_salary  AS "netSalary",
                     pr.payment_status  AS "paymentStatus",
                     pr.paid_at AS "paidAt",
                     COUNT(*) OVER()  AS total_count
                     FROM payroll_records pr
                     INNER JOIN staff s
                     ON s.id = pr.staff_id ${where} ORDER BY pr.created_at DESC
                     LIMIT $${idx++}  OFFSET $${idx}  `;
        params.push(size, offset);
        const result = await query(sql, params);
        return { items: result.rows, total: result.rows.length ? Number(result.rows[0].total_count) : 0 };
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch payslips");
    }
};

const getPayslipById = async (id) => {
    try {
        const sql = ` SELECT pr.*, s.user_id AS "userId", s.name AS "staffName", s.role AS "staffRole", ps.payroll_month AS "payrollMonth",
                     ps.payroll_year AS "payrollYear", ps.status AS "payrollStatus"
                     FROM payroll_records pr  INNER JOIN staff s
                     ON s.id = pr.staff_id INNER JOIN payroll_runs ps
                      ON ps.id = pr.payroll_run_id  WHERE pr.id = $1  `;
        const result = await query(sql, [id]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to fetch payslip");
    }
};

const createPayScale = async (payload) => {
    try {
        const sql = ` INSERT INTO pay_scales(tenant_id,code, name,basic_salary,hra,transport_allowance, medical_allowance,special_allowance,pf_percentage,tax_percentage,is_active)
            VALUES ($1,$2,$3,$4,$5, $6,$7,$8,$9,$10,$11)RETURNING *`;
        const result = await query(sql, [
            payload.tenantId,
            payload.code,
            payload.name,
            payload.basicSalary,
            payload.hra || 0,
            payload.transportAllowance || 0,
            payload.medicalAllowance || 0,
            payload.specialAllowance || 0,
            payload.pfPercentage || 0,
            payload.taxPercentage || 0,
            payload.isActive ?? true
        ]);
        return result.rows[0];
    } catch (error) {
        rethrowAsAppError(error, "Failed to create pay scale");
    }
};

const updatePayScale = async (id, payload) => {
    try {
        const sql = `UPDATE pay_scales
                 SET
                code = $2,
                name = $3,
                basic_salary = $4,
                hra = $5,
                transport_allowance = $6,
                medical_allowance = $7,
                special_allowance = $8,
                pf_percentage = $9,
                tax_percentage = $10,
                is_active = $11,
                updated_at = NOW()
                WHERE id = $1
                 RETURNING
                id,
                tenant_id AS "tenantId",
                code,
                name,
                basic_salary AS "basicSalary",
                hra,
                transport_allowance AS "transportAllowance",
                medical_allowance AS "medicalAllowance",
                special_allowance AS "specialAllowance",
                pf_percentage AS "pfPercentage",
                tax_percentage AS "taxPercentage",
                is_active AS "isActive",
                updated_at AS "updatedAt"
        `;

        const result = await query(sql, [
            id,
            payload.code,
            payload.name,
            payload.basicSalary,
            payload.hra,
            payload.transportAllowance,
            payload.medicalAllowance,
            payload.specialAllowance,
            payload.pfPercentage,
            payload.taxPercentage,
            payload.isActive
        ]);

        return result.rows[0];

    } catch (error) {
        rethrowAsAppError(error, "Failed to update pay scale");
    }
};


module.exports = {
    getPayrollRuns,
    createPayrollRun,
    getPayrollRunById,
    approvePayrollRun,
    payPayrollRun,
    getPayrollStaff,
    getStaffById,
    getSalaryProfile,
    updateSalaryProfile,
    getPayslips,
    getPayslipById,
    getPayScales,
    getPayScaleById,
    createPayScale,
    updatePayScale

};