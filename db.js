const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: '127.0.0.1',
  database: 'livraria_db',
  password: 'sua_senha_aqui',
  port: 5432,
});

module.exports = pool;