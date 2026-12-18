const { faker } = require('@faker-js/faker');
const SpecialtyModel = require('../models/specialtyModel');

const seedSpecialties = () => {
    const specialtiesList = [
        { code: 'CAR', name: 'Cardiología' },
        { code: 'PED', name: 'Pediatría' },
        { code: 'DER', name: 'Dermatología' },
        { code: 'NEU', name: 'Neurología' },
        { code: 'GIN', name: 'Ginecología' },
        { code: 'OFT', name: 'Oftalmología' },
        { code: 'PSI', name: 'Psiquiatría' },
        { code: 'TRA', name: 'Traumatología' }
    ];

    const specialties = specialtiesList.map(({ code, name }) => ({
        code,
        name,
        durationMinutes: faker.helpers.arrayElement([15, 30, 45, 60]),
        consultationFee: faker.number.int({ min: 50, max: 150 })
    }));

    return SpecialtyModel.insertMany(specialties);
};

module.exports = seedSpecialties;