const { AuthForbiddenError } = require('../errors/authErrors');
const { Role } = require('../domain/Role');

const requireRole = (...roles) => (req, res, next) => {
    const userRoles = req.user?.roles ?? [];
    const hasRole = [...roles, Role.ADMIN].some(role => userRoles.includes(role));

    if (!hasRole) {
        return next(new AuthForbiddenError());
    }

    next();
};

module.exports = requireRole;
