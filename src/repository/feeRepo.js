const { query } = require("../config/db");

const findAllPlans = async () => {
  const result = await query(
    "SELECT id, name, amount FROM fee_plans ORDER BY created_at DESC"
  );
  return result.rows;
};

module.exports = {
  findAllPlans
};
