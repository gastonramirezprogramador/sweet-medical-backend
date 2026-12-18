const { ALLOWED_ORIGINS } = require('../config');
const cors = require('cors');

const allowedOrigins = ALLOWED_ORIGINS ? ALLOWED_ORIGINS.split(',').map(origin => origin.trim()) : [];

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        }

        callback(new Error('No permitido por CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
};

const corsMiddleware = cors(corsOptions)

module.exports = corsMiddleware;