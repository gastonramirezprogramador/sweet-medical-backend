const mongoose = require('mongoose');
const { ZodError } = require('zod');
const logger = require('../utils/logger');

const errorMiddleware = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    if (err instanceof ZodError) {
        const validationMessage = err.issues.map(issue => issue.message).join(', ');
        return res.status(400).json({ error: validationMessage });
    }

    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ error: `El ID proporcionado no tiene un formato válido` });
    }

    const status = err.status || 500;
    const message = err.message || "Error interno del servidor";

    logger.error(message);

    return res.status(status).json({
        error: message
    })
}

module.exports = errorMiddleware