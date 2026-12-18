const winston = require('winston');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..', '..');
const logDir = path.join(rootDir, 'logs');

const customFormat = winston.format((info) => {
    if (info.stack) {
        const projectFolderName = path.basename(rootDir);
        const escapedRootDir = rootDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedRootDir, 'g');
        
        info.stack = info.stack.replace(regex, projectFolderName);
    }

    return info;
});

const transports = [];

try {
    fs.mkdirSync(logDir, { recursive: true });

    transports.push(
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            maxsize: 10 * 1024 * 1024,
            maxFiles: 5,
            tailable: true
        }),
        new winston.transports.File({
            filename: path.join(logDir, 'all.log'),
            maxsize: 10 * 1024 * 1024,
            maxFiles: 5,
            tailable: true
        })
    );
} catch (error) {
    console.warn(`Logger file transports disabled: ${error.message}`);
}

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.errors({ stack: true }),
        customFormat(),
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.json()
    ),
    transports
});

if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
    logger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, stack }) => {
                return `${timestamp} [${level}]: ${message} ${stack ? `\n${stack}` : ''}`;
            })
        ),
    }));
}

module.exports = logger;
