const { query } = require("../config/db");

async function listByClass(classId) {
  let sql = "SELECT id, name, class_id FROM sections WHERE 1=1";
  const params = [];

  if (classId) {
    sql += ` AND class_id=$${params.length + 1}`;
    params.push(classId);
  }

  sql += " ORDER BY created_at DESC";

  return (await query(sql, params)).rows;
}

module.exports = { listByClass };

