const { Pool } = require('pg');
const config = require('./index');

const pool = new Pool({
  user: config.postgres.user,
  password: config.postgres.password,
  host: config.postgres.host,
  port: config.postgres.port,
  database: config.postgres.database,
});

module.exports = pool;