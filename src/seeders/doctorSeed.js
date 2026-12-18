const { faker } = require('@faker-js/faker');
const DoctorModel = require('../models/doctorModel');

const seedDoctors = (users, specialties, procedures, locations) => {
    const doctors = users.map((user) => ({
        userId: user._id,
        tuition: `MN-${faker.string.numeric(5)}`,
        name: `Dr. ${user.fullName}`,
        specialties: faker.helpers.arrayElements(specialties, { min: 1, max: 2 }).map(s => s._id),
        procedures: faker.helpers.arrayElements(procedures, { min: 1, max: 4 }).map(p => p._id),
        locations: faker.helpers.arrayElements(locations, { min: 1, max: 2 }).map(l => l._id)
    }));

    return DoctorModel.insertMany(doctors);
};

module.exports = seedDoctors;
