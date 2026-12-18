const jwt = require('jsonwebtoken');
const { JWT_ACCESS_SECRET } = require('../config');
const { AuthMissingTokenError, AuthInvalidTokenError, AuthExpiredTokenError } = require('../errors/authErrors');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
        return next(new AuthMissingTokenError());
    }

    jwt.verify(token, JWT_ACCESS_SECRET, (err, user) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return next(new AuthExpiredTokenError());
            }

            return next(new AuthInvalidTokenError());
        }

        req.user = user
        next();
    });
};

module.exports = authMiddleware;