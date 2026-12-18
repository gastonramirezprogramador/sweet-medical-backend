const { faker } = require('@faker-js/faker');
const LocationModel = require('../models/locationModel');

const seedLocations = (quantity = 5) => {
    const locations = Array.from({ length: quantity }).map(() => ({
        name: faker.helpers.arrayElement([
            'Sede Central', 
            'Consultorios Externos', 
            'Anexo Hospitalario', 
            'Centro Médico ' + faker.location.city(),
            'Clínica ' + faker.person.lastName()
        ]),
        address: faker.location.streetAddress() + ', ' + faker.location.city()
    }));

    return LocationModel.insertMany(locations);
};

module.exports = seedLocations;