const DoctorService = require('../services/doctorService');
const requireOwnerOrAdmin = require('./ownershipMiddleware');
const { Role } = require('../domain/Role');

const doctorReadOwnership = requireOwnerOrAdmin(
    req => DoctorService.instance()
        .getDoctorById(req.params.id)
        .then(doc => doc?.userId),
    [Role.PATIENT]
);

module.exports = doctorReadOwnership;
