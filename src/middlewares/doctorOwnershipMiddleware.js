const DoctorService = require('../services/doctorService');
const requireOwnerOrAdmin = require('./ownershipMiddleware');

const doctorOwnership = requireOwnerOrAdmin(req =>
    DoctorService.instance()
        .getDoctorById(req.params.id)
        .then(doc => doc?.userId)
);

module.exports = doctorOwnership;
