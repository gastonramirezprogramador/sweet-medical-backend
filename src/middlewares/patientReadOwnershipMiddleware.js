const PatientService = require('../services/patientService');
const requireOwnerOrAdmin = require('./ownershipMiddleware');
const { Role } = require('../domain/Role');

const patientReadOwnership = requireOwnerOrAdmin(
    req => PatientService.instance()
        .getPatientById(req.params.id)
        .then(p => p?.userId),
    [Role.DOCTOR]
);

module.exports = patientReadOwnership;
