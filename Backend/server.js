const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '.env'),
});

const express = require('express');
const cors = require('cors');

const db = require('./config/database');
const router = require('./routes/questoesVestibularesRoutes');
const authRoutes = require('./routes/authroutes');
const authMiddleware = require('./middleware/auth');

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : ['*'];

app.use(
    cors({
        origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);
app.use(express.json());

// Healthcheck para monitoramento da API e conexão com Supabase/PostgreSQL
const healthHandler = async (req, res) => {
    try {
        await db.query('SELECT 1');
        return res.json({
            status: 'ok',
            service: 'geosphere-api',
            database: 'connected',
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        return res.status(503).json({
            status: 'error',
            service: 'geosphere-api',
            database: 'disconnected',
            error: error.message,
            timestamp: new Date().toISOString(),
        });
    }
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Rotas principais e prefixadas em /api
app.use('/api', authRoutes);
app.use('/api', router);
app.use('/', router);

app.get('/api/dashboard', authMiddleware, (req, res) => {
    res.json({
        success: true,
        user: req.user,
    });
});

const PORT = parseInt(process.env.PORT, 10) || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log('='.repeat(50));
        console.log('🚀 Servidor GeoSphere rodando!');
        console.log(`📍 URL: http://localhost:${PORT}`);
        console.log(`💾 Banco: ${process.env.DATABASE_URL ? 'Supabase / PostgreSQL (Cloud)' : `PostgreSQL (${process.env.DB_NAME || 'não configurado'})`}`);
        console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
        console.log('='.repeat(50));
    });
}

module.exports = app;
