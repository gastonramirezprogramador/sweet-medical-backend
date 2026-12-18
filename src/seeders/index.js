const path = require('path');

if (require.main === module) {
    require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
}

const mongoose = require('mongoose');
const { connect, close } = require('../clients/mongoClient');

const seedUsers = require('./userSeed');
const seedSpecialties = require('./specialtySeed');
const seedProcedures = require('./procedureSeed');
const seedLocations = require('./locationSeed');
const seedPlans = require('./planSeed');
const seedProviders = require('./providerSeed');
const seedDoctors = require('./doctorSeed');
const seedAvailabilities = require('./availabilitySeed');
const seedNotifications = require('./notificationSeed');
const seedPatients = require('./patientSeed');
const seedAppointments = require('./appointmentSeed');
const { Role } = require('../domain/Role');

const runSeeder = () => {
    return mongoose.connection.dropDatabase()
        .then(() => {
            return Promise.all([
                seedUsers(8), 
                seedSpecialties(),
                seedProcedures(),
                seedLocations(3)
            ]);
        })
        .then((results) => {
            const [users, specialties, procedures, locations] = results;
            const doctorUsers = users.filter(u => u.roles.includes(Role.DOCTOR));
            const patientUsers = users.filter(u => u.roles.includes(Role.PATIENT));

            return Promise.all([
                seedPlans(specialties, procedures),
                seedDoctors(doctorUsers, specialties, procedures, locations),
                seedNotifications(doctorUsers, patientUsers),
                Promise.resolve(patientUsers),
                Promise.resolve(procedures),
                Promise.resolve(locations)
            ]);
        })
        .then((results) => {
            const [plans, doctors, /* notifications */, patientUsers, procedures, locations] = results;
            return Promise.all([
                seedProviders(plans),
                seedAvailabilities(doctors),
                Promise.resolve(doctors),
                Promise.resolve(patientUsers),
                Promise.resolve(procedures),
                Promise.resolve(locations)
            ]);
        })
        .then((results) => {
            const [providers, availabilities, doctors, patientUsers, procedures, locations] = results;
            
            return seedPatients(patientUsers, providers).then(patients => {
                return { doctors, patients, availabilities, locations, procedures };
            });
        })
        .then((data) => {
            return seedAppointments(data.doctors, data.patients, data.availabilities, data.locations, data.procedures);
        });
};

if (require.main === module) {
    connect()
        .then(() => runSeeder())
        .then(() => console.log('Seeding completado exitosamente.'))
        .catch(err => console.error('Error generando datos:', err))
        .finally(() => close());
}

module.exports = { runSeeder };