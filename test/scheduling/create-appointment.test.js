const request = require('supertest');

const app = require('../../src/app');

const DoctorRepository = require('../../src/repositories/doctorRepository');
const AvailabilityRepository = require('../../src/repositories/availabilityRepository');
const PatientRepository = require('../../src/repositories/patientRepository');
const AppointmentRepository = require('../../src/repositories/appointmentRepository');

const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');
const { runSeeder } = require('../../src/seeders');
const mongoose = require('mongoose');

const { createValidStartsAt } = require('../utils/dateHelper');
const { generateTestToken } = require('../utils/authHelper');
const { Role } = require('../../src/domain/Role');

describe('Appointment creation API', () => {
	const doctorRepository = DoctorRepository.instance();
	const patientRepository = PatientRepository.instance();
	const availabilityRepository = AvailabilityRepository.instance();
    const appointmentRepository = AppointmentRepository.instance();
	const token = generateTestToken([Role.PATIENT]);

	beforeEach(() => {
		return runSeeder()
            .then(() => {
                return appointmentRepository.getAppointments();
            })
            .then((appointments) => {
                const pendingUpdates = appointments
                    .filter(appointment => appointment.status !== AppointmentStatus.CANCELLED)
                    .map(appointment => {
                        return appointmentRepository.updateAppointment(
                            appointment.id.toString(),
                            { status: AppointmentStatus.CANCELLED }
                        );
                    });

                return Promise.all(pendingUpdates);
            });
	});

	test('creates an appointment when doctor availability matches the requested slot', () => {
        return Promise.all([
            doctorRepository.getDoctors(),
            patientRepository.getPatients()
        ]).then(([doctors, patients]) => {
            const doctor = doctors[0];
            const patient = patients[0];

            return availabilityRepository.getAvailabilities({ doctorId: doctor.id.toString() })
                .then(availabilities => {
                    const availability = availabilities[0];

                    const payload = {
                        doctorId: doctor.id.toString(),
                        patientId: patient.id.toString(),
                        availabilityId: availability.id.toString(),
                        locationId: doctor.locations[0].id.toString(),
                        procedureId: doctor.procedures[0].id.toString(),
                        costs: 1500,
                        startsAt: createValidStartsAt(availability)
                    };

                    return request(app)
                        .post('/appointments')
                        .set('Authorization', `Bearer ${token}`)
                        .send(payload);
                });
        })
        .then(response => {
            expect(response.status).toBe(201);
            expect(response.body.data.status).toBe(AppointmentStatus.SCHEDULED);
            expect(mongoose.Types.ObjectId.isValid(response.body.data.id)).toBe(true);
        });
    });

	test('rejects an appointment when overlaps with another appointment', () => {
        return Promise.all([
            doctorRepository.getDoctors(),
            patientRepository.getPatients()
        ]).then(([doctors, patients]) => {
            const doctor = doctors[0];
            const patient = patients[0];

            return availabilityRepository.getAvailabilities({ doctorId: doctor.id.toString() })
                .then(availabilities => {
                    const availability = availabilities[0];

                    const appointmentData = {
                        doctorId: doctor.id.toString(),
                        patientId: patient.id.toString(),
                        availabilityId: availability.id.toString(),
                        locationId: doctor.locations[0].id.toString(),
                        procedureId: doctor.procedures[0].id.toString(),
                        costs: 1500,
                        startsAt: createValidStartsAt(availability)
                    };

                    return request(app)
                        .post('/appointments')
                        .set('Authorization', `Bearer ${token}`)
                        .send(appointmentData)
                        .then(() => {
                            return request(app)
                                .post('/appointments')
                                .set('Authorization', `Bearer ${token}`)
                                .send(appointmentData);
                        });
                });
        })
        .then(response => {
            expect(response.status).toBe(409);
            expect(response.body.error).toMatch(/disponibilidad/i);
        });
    });

	test('rejects an appointment when no matching doctor availability exists', () => {
		return Promise.all([
			doctorRepository.getDoctors(),
			patientRepository.getPatients()
		]).then(([doctors, patients]) => {
			const doctor = doctors[0];
			const patient = patients[0];

			return availabilityRepository.getAvailabilities({ doctorId: doctor.id.toString() })
                .then(availabilities => {
                    return request(app)
						.post('/appointments')
						.set('Authorization', `Bearer ${token}`)
						.send({
							doctorId: doctor.id.toString(),
							patientId: patient.id.toString(),
							availabilityId: availabilities[0].id.toString(),
							locationId: doctor.locations[0].id.toString(),
							procedureId: doctor.procedures[0].id.toString(),
							costs: 100,
							startsAt: '2026-05-11T03:15:00.000Z'
						});
                });
		})
		.then(response => {
			expect(response.status).toBe(409);
			expect(response.body.error).toMatch(/disponibilidad/i);
		});
	});
});
