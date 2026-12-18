const PatientService = require('../services/patientService');
const requireOwnerOrAdmin = require('./ownershipMiddleware');

const patientOwnership = requireOwnerOrAdmin(req =>
    PatientService.instance()
        .getPatientById(req.params.id)
        .then(p => p?.userId)
);

module.exports = patientOwnership;
