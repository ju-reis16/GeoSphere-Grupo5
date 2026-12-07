const { Pool } = require('pg');

const isProduction =
    process.env.NODE_ENV === 'production' ||
    Boolean(process.env.VERCEL);

// Reconhece as variáveis cadastradas na Vercel
const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_URL_NON_POOLING;

const poolConfig = connectionString
    ? {
          connectionString,
          ssl: { rejectUnauthorized: false },
          max: isProduction ? 5 : 10,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
      }
    : {
          host: process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.DB_PORT, 10) || 5432,
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
          ssl: process.env.DB_SSL === 'true'
              ? { rejectUnauthorized: false }
              : false,
          max: isProduction ? 5 : 10,
          connectionTimeoutMillis: 10000,
      };

const pool = new Pool(poolConfig);

pool.on('error', (error) => {
    console.error('Erro inesperado no pool PostgreSQL:', error);
});

module.exports = pool;