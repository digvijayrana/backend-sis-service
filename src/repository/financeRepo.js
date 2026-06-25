const { randomUUID } = require("crypto");
const { query } = require("../config/db");
const { rethrowAsAppError } = require("../utils/errorHelper");

async function listFeeStructures() {
  try {
    const { rows } = await query(`
      SELECT
        id,
        name,
        description,
        "academicYear",
        class,
        components,
        "totalAmount",
        "createdAt",
        "updatedAt"
      FROM fee_structures
      ORDER BY "createdAt" DESC
    `);
    return rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to list fee structures");
  }
}

async function getFeeStructure(id) {
  const { rows } = await query(`SELECT * FROM fee_structures WHERE id=$1`, [id]);
  return rows[0] || null;
}

async function createFeeStructure(dto) {
  try {
    const { rows } = await query(
      `
      INSERT INTO fee_structures
        (id, name, description, "academicYear", class, components, "totalAmount", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6::json,$7,now(),now())
      RETURNING *
      `,
      [
        dto.id || randomUUID(),
        dto.name,
        dto.description || dto.internalNotes || null,
        dto.academicYear,
        Array.isArray(dto.applicableClasses) ? dto.applicableClasses.join(",") : dto.class || null,
        JSON.stringify(dto.components || []),
        dto.totalAmount || sumComponents(dto.components),
      ]
    );
    return rows[0];
  } catch (error) {
    rethrowAsAppError(error, "Failed to create fee structure");
  }
}

async function updateFeeStructure(id, dto) {
  try {
    const { rows } = await query(
      `
      UPDATE fee_structures
      SET name=$1,
          description=$2,
          "academicYear"=$3,
          class=$4,
          components=$5::json,
          "totalAmount"=$6,
          "updatedAt"=now()
      WHERE id=$7
      RETURNING *
      `,
      [
        dto.name,
        dto.description || dto.internalNotes || null,
        dto.academicYear,
        Array.isArray(dto.applicableClasses) ? dto.applicableClasses.join(",") : dto.class || null,
        JSON.stringify(dto.components || []),
        dto.totalAmount || sumComponents(dto.components),
        id,
      ]
    );
    return rows[0] || null;
  } catch (error) {
    rethrowAsAppError(error, "Failed to update fee structure");
  }
}

async function listFeeDemands() {
  try {
    const { rows } = await query(`
      SELECT
        fd.*,
        s.admission_no,
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS student_name,
        c.name AS class_name,
        sec.name AS section_name,
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS guardian_name,
        g.mobile AS guardian_mobile
      FROM fee_demands fd
      LEFT JOIN students s ON s.id = fd."studentId"
      LEFT JOIN classes c ON c.id = s.class_id
      LEFT JOIN sections sec ON sec.id = s.section_id
      LEFT JOIN guardians g ON g.id = s.guardian_id
      ORDER BY fd."createdAt" DESC
    `);
    return rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to list fee demands");
  }
}

async function getFeeDemand(id) {
  const rows = await listFeeDemands();
  return rows.find((row) => String(row.id) === String(id)) || null;
}

async function createFeeDemand(dto) {
  try {
    const { rows } = await query(
      `
      INSERT INTO fee_demands
        (id, "studentId", "academicYear", "feeStructureId", amount, "dueDate", status, "issuedAt", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,now(),now(),now())
      RETURNING *
      `,
      [
        dto.id || randomUUID(),
        dto.studentId,
        dto.academicYear,
        dto.feeStructureId,
        dto.totalAmount || dto.amount || 0,
        dto.dueDate || null,
        normalizeDemandStatus(dto.status),
      ]
    );
    return rows[0];
  } catch (error) {
    rethrowAsAppError(error, "Failed to create fee demand");
  }
}

async function updateFeeDemand(id, dto) {
  try {
    const { rows } = await query(
      `
      UPDATE fee_demands
      SET amount=$1,
          "dueDate"=$2,
          status=$3,
          "updatedAt"=now()
      WHERE id=$4
      RETURNING *
      `,
      [dto.totalAmount || dto.amount || 0, dto.dueDate || null, normalizeDemandStatus(dto.status), id]
    );
    return rows[0] || null;
  } catch (error) {
    rethrowAsAppError(error, "Failed to update fee demand");
  }
}

async function listPayments(tenantId) {
  try {
    const { rows } = await query(
      `
      SELECT
        p.*,
        i.invoice_no,
        i.student_id,
        s.admission_no,
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS student_name,
        c.name AS class_name,
        sec.name AS section_name,
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS guardian_name,
        g.mobile AS guardian_mobile
      FROM payments p
      LEFT JOIN invoices i ON i.id = p.invoice_id
      LEFT JOIN students s ON s.id = i.student_id
      LEFT JOIN classes c ON c.id = s.class_id
      LEFT JOIN sections sec ON sec.id = s.section_id
      LEFT JOIN guardians g ON g.id = s.guardian_id
      WHERE ($1::uuid IS NULL OR p.tenant_id=$1)
      ORDER BY p.created_at DESC
      `,
      [tenantId || null]
    );
    return rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to list payments");
  }
}

async function getPayment(tenantId, id) {
  const rows = await listPayments(tenantId);
  return rows.find((row) => String(row.id) === String(id)) || null;
}

async function listRefunds() {
  try {
    const { rows } = await query(`
      SELECT
        r.*,
        p.gateway_payment_id,
        i.invoice_no,
        s.admission_no,
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS student_name,
        c.name AS class_name,
        sec.name AS section_name,
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS guardian_name
      FROM refund_requests r
      LEFT JOIN payments p ON p.id = r."paymentId"
      LEFT JOIN invoices i ON i.id = p.invoice_id
      LEFT JOIN students s ON s.id = r."studentId"
      LEFT JOIN classes c ON c.id = s.class_id
      LEFT JOIN sections sec ON sec.id = s.section_id
      LEFT JOIN guardians g ON g.id = s.guardian_id
      ORDER BY r."createdAt" DESC
    `);
    return rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to list refunds");
  }
}

async function getRefund(id) {
  const rows = await listRefunds();
  return rows.find((row) => String(row.id) === String(id)) || null;
}

async function createRefund(dto) {
  try {
    const { rows } = await query(
      `
      INSERT INTO refund_requests
        (id, "studentId", "paymentId", amount, reason, status, remarks, "requestedAt", "createdAt", "updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,now(),now(),now())
      RETURNING *
      `,
      [
        dto.id || randomUUID(),
        dto.studentId,
        dto.paymentId,
        dto.amount,
        dto.reason,
        normalizeRefundStatus(dto.status),
        dto.approvalNote || dto.remarks || null,
      ]
    );
    return rows[0];
  } catch (error) {
    rethrowAsAppError(error, "Failed to create refund");
  }
}

async function updateRefund(id, dto) {
  try {
    const { rows } = await query(
      `
      UPDATE refund_requests
      SET amount=$1,
          reason=$2,
          status=$3,
          remarks=$4,
          "processedAt"=$5,
          "updatedAt"=now()
      WHERE id=$6
      RETURNING *
      `,
      [
        dto.amount,
        dto.reason,
        normalizeRefundStatus(dto.status),
        dto.approvalNote || dto.remarks || null,
        dto.status === "PROCESSED" ? new Date() : dto.processedAt || null,
        id,
      ]
    );
    return rows[0] || null;
  } catch (error) {
    rethrowAsAppError(error, "Failed to update refund");
  }
}

async function listReconciliations() {
  const { rows } = await query(`SELECT * FROM reconciliations ORDER BY "createdAt" DESC`);
  return rows;
}

async function createReconciliation(dto) {
  const { rows } = await query(
    `
    INSERT INTO reconciliations
      (id, period, demands, payments, status, discrepancies, "createdAt", "updatedAt")
    VALUES ($1,$2,$3::json,$4::json,$5,$6::json,now(),now())
    ON CONFLICT (id) DO UPDATE
    SET period=EXCLUDED.period,
        demands=EXCLUDED.demands,
        payments=EXCLUDED.payments,
        status=EXCLUDED.status,
        discrepancies=EXCLUDED.discrepancies,
        "updatedAt"=now()
    RETURNING *
    `,
    [
      dto.id || randomUUID(),
      dto.period || dto.statementPeriod || "Unspecified",
      JSON.stringify(dto.demands || []),
      JSON.stringify(dto.payments || []),
      dto.status || "pending",
      JSON.stringify(dto.discrepancies || []),
    ]
  );
  return rows[0];
}

async function getSetting(tenantId, key) {
  try {
    const { rows } = await query(
      `
      SELECT setting_value
      FROM finance_settings
      WHERE setting_key=$1 AND ($2::uuid IS NULL OR tenant_id=$2)
      ORDER BY tenant_id NULLS LAST
      LIMIT 1
      `,
      [key, tenantId || null]
    );
    return rows[0]?.setting_value || [];
  } catch (error) {
    rethrowAsAppError(error, "Failed to fetch finance setting");
  }
}

async function saveSetting(tenantId, key, value) {
  try {
    const { rows } = await query(
      `
      INSERT INTO finance_settings (tenant_id, setting_key, setting_value, updated_at)
      VALUES ($1,$2,$3::jsonb,now())
      ON CONFLICT (tenant_id, setting_key) DO UPDATE
      SET setting_value=EXCLUDED.setting_value,
          updated_at=now()
      RETURNING setting_value
      `,
      [tenantId || null, key, JSON.stringify(value || [])]
    );
    return rows[0].setting_value;
  } catch (error) {
    rethrowAsAppError(error, "Failed to save finance setting");
  }
}

async function classFeeStatus(tenantId, filters = {}) {
  try {
    const params = [tenantId || null];
    let where = `WHERE ($1::uuid IS NULL OR s.tenant_id=$1) AND s.deleted_at IS NULL`;

    if (filters.className && filters.className !== "ALL") {
      params.push(filters.className);
      where += ` AND c.name=$${params.length}`;
    }

    if (filters.sectionName && filters.sectionName !== "ALL") {
      params.push(filters.sectionName);
      where += ` AND sec.name=$${params.length}`;
    }

    const { rows } = await query(
      `
      SELECT
        s.id AS student_id,
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS student_name,
        s.admission_no,
        c.name AS class_name,
        sec.name AS section_name,
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS guardian_name,
        g.mobile AS guardian_mobile,
        COALESCE(SUM(fd.amount), 0) AS total_amount,
        COALESCE(SUM(CASE WHEN fd.status='paid' THEN fd.amount ELSE 0 END), 0) AS paid_amount
      FROM students s
      LEFT JOIN classes c ON c.id = s.class_id
      LEFT JOIN sections sec ON sec.id = s.section_id
      LEFT JOIN guardians g ON g.id = s.guardian_id
      LEFT JOIN fee_demands fd ON fd."studentId" = s.id
      ${where}
      GROUP BY s.id, c.name, sec.name, g.first_name, g.last_name, g.mobile
      ORDER BY c.name, sec.name, s.first_name
      `,
      params
    );
    return rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to fetch class fee status");
  }
}

async function report(reportId) {
  if (reportId === "DAILY_COLLECTION") {
    const { rows } = await query(`
      SELECT to_char(COALESCE(processed_at, created_at)::date, 'YYYY-MM-DD') AS "Date", SUM(amount)::numeric AS "Amount"
      FROM payments
      GROUP BY COALESCE(processed_at, created_at)::date
      ORDER BY COALESCE(processed_at, created_at)::date DESC
    `);
    return rows;
  }

  if (reportId === "CLASS_PENDING") {
    const { rows } = await query(`
      SELECT c.name AS "Class", COUNT(DISTINCT s.id)::int AS "Students", COALESCE(SUM(fd.amount),0)::numeric AS "PendingAmount"
      FROM fee_demands fd
      JOIN students s ON s.id = fd."studentId"
      LEFT JOIN classes c ON c.id = s.class_id
      WHERE fd.status IN ('pending','partial','overdue')
      GROUP BY c.name
      ORDER BY c.name
    `);
    return rows;
  }

  if (reportId === "GUARDIAN_DUES") {
    const { rows } = await query(`
      SELECT
        TRIM(CONCAT(g.first_name, ' ', g.last_name)) AS "Guardian",
        COUNT(DISTINCT s.id)::int AS "Students",
        COALESCE(SUM(fd.amount),0)::numeric AS "PendingAmount"
      FROM fee_demands fd
      JOIN students s ON s.id = fd."studentId"
      LEFT JOIN guardians g ON g.id = s.guardian_id
      WHERE fd.status IN ('pending','partial','overdue')
      GROUP BY g.first_name, g.last_name
      ORDER BY "PendingAmount" DESC
    `);
    return rows;
  }

  if (reportId === "STUDENT_LEDGER") {
    const { rows } = await query(`
      SELECT
        to_char(fd."issuedAt"::date, 'YYYY-MM-DD') AS "Date",
        CONCAT('Demand ', fd.id) AS "Description",
        fd.amount::numeric AS "Debit",
        0::numeric AS "Credit",
        fd.amount::numeric AS "Balance"
      FROM fee_demands fd
      ORDER BY fd."issuedAt" DESC
      LIMIT 100
    `);
    return rows;
  }

  if (reportId === "PAYMENT_MODE") {
    const { rows } = await query(`
      SELECT COALESCE(gateway, 'Unknown') AS "Mode", SUM(amount)::numeric AS "Amount"
      FROM payments
      GROUP BY gateway
      ORDER BY "Amount" DESC
    `);
    return rows;
  }

  if (reportId === "REFUND_SUMMARY") {
    const { rows } = await query(`
      SELECT
        to_char(r."requestedAt"::date, 'YYYY-MM-DD') AS "Date",
        TRIM(CONCAT(s.first_name, ' ', s.last_name)) AS "Student",
        r.amount::numeric AS "Amount",
        r.status AS "Status"
      FROM refund_requests r
      LEFT JOIN students s ON s.id = r."studentId"
      ORDER BY r."requestedAt" DESC
    `);
    return rows;
  }

  return [];
}

function sumComponents(components = []) {
  return components.reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function normalizeDemandStatus(status = "ISSUED") {
  const map = {
    DRAFT: "pending",
    ISSUED: "pending",
    PARTIALLY_PAID: "partial",
    PAID: "paid",
    OVERDUE: "overdue",
    CANCELLED: "pending",
  };
  return map[String(status).toUpperCase()] || "pending";
}

function normalizeRefundStatus(status = "REQUESTED") {
  const map = {
    REQUESTED: "requested",
    APPROVED: "approved",
    REJECTED: "declined",
    DECLINED: "declined",
    PROCESSED: "processed",
  };
  return map[String(status).toUpperCase()] || "requested";
}

module.exports = {
  listFeeStructures,
  getFeeStructure,
  createFeeStructure,
  updateFeeStructure,
  listFeeDemands,
  getFeeDemand,
  createFeeDemand,
  updateFeeDemand,
  listPayments,
  getPayment,
  listRefunds,
  getRefund,
  createRefund,
  updateRefund,
  listReconciliations,
  createReconciliation,
  getSetting,
  saveSetting,
  classFeeStatus,
  report,
};
