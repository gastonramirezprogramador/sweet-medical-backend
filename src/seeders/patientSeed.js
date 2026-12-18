const { faker } = require('@faker-js/faker');
const PatientModel = require('../models/patientModel');

const seedPatients = (users, providers) => {
    const patients = users.map((user) => {
        const provider = faker.helpers.arrayElement(providers);
        const planId = faker.helpers.arrayElement(provider.plans);

        return {
            userId: user._id,
            dni: faker.string.numeric(8),
            name: user.fullName,
            providerId: provider._id,
            planId: planId
        };
    });

    return PatientModel.insertMany(patients);
};

module.exports = seedPatients;
