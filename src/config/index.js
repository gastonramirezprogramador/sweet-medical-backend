const NODE_ENV = process.env.NODE_ENV || "develop";
const PORT = process.env.PORT || 3000;
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "sweet123";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "sweet123";
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || 900; // 15 minutos
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || 604800; // 7 días
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || 'http://localhost:3000'
const MONGO_MAX_RETRIES = Number(process.env.MONGO_MAX_RETRIES) || 5;
const MONGO_RETRY_DELAY_MS = Number(process.env.MONGO_RETRY_DELAY_MS) || 1000;
const MONGO_SERVER_SELECTION_TIMEOUT_MS = Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 10000;
const MONGO_SOCKET_TIMEOUT_MS = Number(process.env.MONGO_SOCKET_TIMEOUT_MS) || 45000;
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@sweetmedical.com';
const RESEND_TO_EMAIL = process.env.RESEND_TO_EMAIL || '';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const RESET_PASSWORD_EXPIRES_MS = Number(process.env.RESET_PASSWORD_EXPIRES_MS) || 3600000; // 1 hora

module.exports = {
    NODE_ENV,
    PORT,
    JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRES_IN,
    JWT_REFRESH_EXPIRES_IN,
    ALLOWED_ORIGINS,
    MONGO_MAX_RETRIES,
    MONGO_RETRY_DELAY_MS,
    MONGO_SERVER_SELECTION_TIMEOUT_MS,
    MONGO_SOCKET_TIMEOUT_MS,
    RESEND_API_KEY,
    RESEND_FROM_EMAIL,
    RESEND_TO_EMAIL,
    FRONTEND_URL,
    RESET_PASSWORD_EXPIRES_MS
}