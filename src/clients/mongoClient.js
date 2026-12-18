const mongoose = require('mongoose');
const logger = require('../utils/logger');
const {
    MONGO_MAX_RETRIES,
    MONGO_RETRY_DELAY_MS,
    MONGO_SERVER_SELECTION_TIMEOUT_MS,
    MONGO_SOCKET_TIMEOUT_MS
} = require('../config');

// NOTE: La URI de Mongo sigue el siguiente formato: mongodb://[usuario:contraseña@]host[:puerto]/[nombre_de_la_db][?opciones]
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/sweet_medical';

const connectionOptions = {
    serverSelectionTimeoutMS: MONGO_SERVER_SELECTION_TIMEOUT_MS,
    socketTimeoutMS: MONGO_SOCKET_TIMEOUT_MS
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let intentionalClose = false;

mongoose.connection.on('disconnected', () => {
    if (!intentionalClose){
        logger.warn('MongoDB connection lost (Mongoose)');
    }
});

mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB connection restored (Mongoose)');
});

mongoose.connection.on('error', (error) => {
    logger.error(`MongoDB connection error (Mongoose): ${error.message}`);
});

const connect = (attempt = 1) => {
    return mongoose.connect(uri, connectionOptions)
        .then(() => {
            logger.info('Connected to MongoDB (Mongoose)');
        })
        .catch((error) => {
            if (attempt >= MONGO_MAX_RETRIES) {
                logger.error(`Database connection error (Mongoose) after ${attempt} attempts: ${error.message}`);
                throw error;
            }

            const delay = MONGO_RETRY_DELAY_MS * 2 ** (attempt - 1);
            logger.warn(`Database connection attempt ${attempt} failed (Mongoose): ${error.message}. Retrying in ${delay}ms...`);

            return sleep(delay).then(() => connect(attempt + 1));
        });
}

const close = () => {
    intentionalClose = true;
    
    return mongoose.disconnect()
        .then(() => {
            logger.info('MongoDB connection closed (Mongoose)');
        })
        .catch((error) => {
            logger.error(`Error closing connection (Mongoose): ${error.message}`);
        });
}

module.exports = { connect, close };
