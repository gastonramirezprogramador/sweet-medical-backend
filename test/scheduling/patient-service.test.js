const request = require('supertest');
const app = require('../../src/app');
const PatientRepository = require('../../src/repositories/patientRepository');
const AppointmentRepository = require('../../src/repositories/appointmentRepository');
const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');
const { runSeeder } = require('../../src/seeders');
const { test } = require('@jest/globals');
const mongoose = require('mongoose');
const { generateTestToken } = require('../utils/authHelper');
const { Role } = require('../../src/domain/Role');

describe('Patient Appointments API', () => {
    const patientRepository = PatientRepository.instance();
    const appointmentRepository = AppointmentRepository.instance();
    const token = generateTestToken([Role.PATIENT, Role.DOCTOR]);

    beforeEach(() => {
        return runSeeder();
    });

    test('retrieves appointment history for a valid patient', () => {
        return patientRepository.getPatients()
            .then(patients => {
                const patientId = patients[0].id.toString();

                return request(app)
                    .get(`/patients/${patientId}/appointments`)
                    .set('Authorization', `Bearer ${token}`)
                    .then(response => {
                        expect(response.status).toBe(200);
                        const results = response.body;
                        expect(Array.isArray(results)).toBe(true);
                    });
            });
    });

    test('returns 404 when trying to get history of a non-existent patient', () => {
        const fakeId = new mongoose.Types.ObjectId().toString();

        return request(app)
            .get(`/patients/${fakeId}/appointments`)
            .set('Authorization', `Bearer ${token}`)
            .then(response => {
                expect(response.status).toBe(404);
            });
    });

    test('reschedules an appointment successfully', () => {
        return appointmentRepository.getAppointments()
            .then(appointments => {
                const appointment = appointments.find(a => a.status === AppointmentStatus.SCHEDULED) || appointments[0];
                const patientId = appointment.patient.id.toString();
                const appointmentId = appointment.id.toString();

                return patientRepository.getPatientById(patientId)
                    .then(patient => {
                        const patientToken = generateTestToken([Role.PATIENT], patient.userId.toString());

                        const payload = {
                            newDate: '2026-06-01T10:00:00.000Z',
                            newAvailabilityId: appointment.availabilityId.toString(),
                            reason: 'Cambio de turno'
                        };

                        return request(app)
                            .patch(`/patients/${patientId}/appointments/${appointmentId}/reschedule`)
                            .set('Authorization', `Bearer ${patientToken}`)
                            .send(payload)
                            .then(response => {
                                expect(response.status).toBe(200);

                                const data = response.body.data || response.body;

                                expect(data.newAppointment).toBeDefined();
                                expect(data.newAppointment.status).toBe(AppointmentStatus.AVAILABLE);
                            });
                    });
            });
    });

});
