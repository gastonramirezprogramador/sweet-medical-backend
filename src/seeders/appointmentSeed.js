const { faker } = require('@faker-js/faker');
const AppointmentModel = require('../models/appointmentModel');
const { AppointmentStatus } = require('../domain/AppointmentStatus');

const seedAppointments = (doctors, patients, availabilities, locations, procedures) => {
    const appointments = [];

    patients.forEach((patient) => {
        for (let i = 0; i < 2; i++) {
            const doctor = faker.helpers.arrayElement(doctors);
            const location = faker.helpers.arrayElement(locations);
            const procedure = faker.helpers.arrayElement(procedures);
            const status = AppointmentStatus.AVAILABLE;

            const appointmentDate = faker.date.between({
                from: faker.date.recent({ days: 10 }),
                to: faker.date.soon({ days: 10 })
            });

            const docAvailability = availabilities.find(a => a.doctorId.toString() === doctor._id) || faker.helpers.arrayElement(availabilities);

            appointments.push({
                doctor: {
                    id: doctor._id,
                    name: doctor.name,
                    tuition: doctor.tuition
                },
                patient: {
                    id: patient._id,
                    name: patient.name,
                    dni: patient.dni
                },
                availabilityId: docAvailability._id,
                location: {
                    id: location._id,
                    name: location.name,
                    address: location.address
                },
                service: {
                    id: procedure._id,
                    name: procedure.name,
                    code: procedure.code,
                    durationMinutes: procedure.durationMinutes,
                    serviceFee: procedure.procedureFee
                },
                startsAt: appointmentDate,
                costs: faker.number.int({ min: 1500, max: 8000 }),
                status: status,
                statusHistory: [
                    {
                        dateTimeEntry: appointmentDate,
                        status: status,
                        reason: 'Nuevo turno generado'
                    }
                ],
                cancelledAt: status === AppointmentStatus.CANCELLED ? new Date() : null
            });
        }
    });

    return AppointmentModel.insertMany(appointments);
};

module.exports = seedAppointments;
