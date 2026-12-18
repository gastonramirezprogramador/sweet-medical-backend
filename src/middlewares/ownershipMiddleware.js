const { Role } = require('../domain/Role');
const { AuthForbiddenError } = require('../errors/authErrors');

const requireOwnerOrAdmin = (getOwnerId, bypassRoles = []) => (req, res, next) => {
    const userRoles = req.user?.roles ?? [];
    if (userRoles.includes(Role.ADMIN)){
        return next();
    }

    if (bypassRoles.some(r => userRoles.includes(r))){
        return next();
    }

    Promise.resolve(getOwnerId(req))
        .then(ownerId => {
            if (ownerId?.toString() !== req.user?.id?.toString()){
                return next(new AuthForbiddenError());
            }

            next();
        })
        .catch(next);
};

module.exports = requireOwnerOrAdmin;
