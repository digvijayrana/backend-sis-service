const pg = require("pg");
const logger = require("../logger.js");

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

pool.on("connect", () => logger.info({ msg: "DB Connected" }));
pool.on("error", err => logger.error({ msg: "DB Error", err }));

const query = async (text, params = []) => {
  try {
    return await pool.query(text, params);
  } catch (err) {
    logger.error({ msg: "DB_QUERY_ERROR", error: err.message });
    throw err;
  }
};

module.exports = {
  pool,
  query,
};
