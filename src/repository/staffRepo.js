const { query } = require("../config/db");
const { rethrowAsAppError } = require("../utils/errorHelper");

async function list( tenantId, offset, size) {
  try {
    return (await query(
      "SELECT * FROM staff WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [tenantId, size, offset]
    )).rows;
  } catch (error) {
    rethrowAsAppError(error, "Failed to list staff");
  }
}

async function create(tenantId, dto) {
  try {
    await query("BEGIN");
    // 1️⃣ Insert Staff
    const { rows: [staff] } = await query(`INSERT INTO staff(tenant_id,name,role,joining_date,salary,email,phone,metadata)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [tenantId, dto.name, dto.role, dto.joining_date, dto.salary, dto.email, dto.phone,dto.metadata]
    );
    console.log("Created Staff:", staff);

    // 2️⃣ Mapping (Single UPSERT Query)
    if (dto.class_id && dto.section_id) {
      await query( `INSERT INTO section_teacher_mapping
        (tenant_id, class_id, section_id, staff_id, is_class_teacher)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (section_id)
        WHERE is_class_teacher = true

        DO UPDATE
        SET staff_id = EXCLUDED.staff_id,
            class_id = EXCLUDED.class_id,
            updated_at = now()
        `,
        [
          tenantId,
          dto.class_id,
          dto.section_id,
          staff.id,
          dto.is_class_teacher || false,
        ]
      );
    }

    await query("COMMIT");

    return staff;

  } catch (error) {
    await query("ROLLBACK");
    rethrowAsAppError(error, "Failed to create staff with mapping");
  }
}

async function getById(tenantId, id) {
  try {
    const result = await query(
      "SELECT * FROM staff WHERE tenant_id=$1 AND id=$2 LIMIT 1",
      [tenantId, id]
    );
    return result.rows[0] || null;
  } catch (error) {
    rethrowAsAppError(error, "Failed to fetch staff");
  }
}

async function update(tenantId, id, dto) {
  try {
    const fieldMap = {
      name: "name",
      role: "role",
      joining_date: "joining_date",
      salary: "salary",
      email: "email",
      phone: "phone"
    };

    const sets = [];
    const params = [];
    let idx = 1;

    Object.entries(fieldMap).forEach(([payloadKey, column]) => {
      if (dto[payloadKey] !== undefined) {
        sets.push(`${column}=$${idx++}`);
        params.push(dto[payloadKey]);
      }
    });

    if (!sets.length) {
      return getById(tenantId, id);
    }

    sets.push("updated_at=now()");
    params.push(tenantId, id);

    const result = await query(
      `UPDATE staff SET ${sets.join(", ")} WHERE tenant_id=$${idx++} AND id=$${idx} RETURNING *`,
      params
    );
    return result.rows[0] || null;
  } catch (error) {
    rethrowAsAppError(error, "Failed to update staff");
  }
}

module.exports = { list, getById, create, update };
