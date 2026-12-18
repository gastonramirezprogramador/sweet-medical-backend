const request = require('supertest');

const app = require('../../src/app');

const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');
const AppointmentRepository = require('../../src/repositories/appointmentRepository');
const { runSeeder } = require('../../src/seeders');
const { generateTestToken } = require('../utils/authHelper');
const { Role } = require('../../src/domain/Role');

describe('Appointment cancellation HTTP API', () => {
	const appointmentRepository = AppointmentRepository.instance();

    beforeEach(() => {
        return runSeeder();
    });

	test('cancels an appointment when the request arrives more than one hour before the slot', () => {
        const appointmentDate = '2026-05-11T10:15:00.000Z';
        const cancellationDate = '2026-05-11T08:30:00.000Z';
		const token = generateTestToken([Role.PATIENT]);

        return appointmentRepository.getAppointments()
            .then(appointments => {
                const appointment = appointments[0];

                return appointmentRepository.updateAppointment(appointment.id, {
                    startsAt: new Date(appointmentDate)
                }, "Modificación de fecha");
            })
            .then(updatedAppointment => {
                return request(app)
                    .patch(`/appointments/${updatedAppointment.id}/cancel`)
					.set('Authorization', `Bearer ${token}`)
                    .send({
                        cancelledAt: cancellationDate,
                        reason: "Cambio de turno"
                    });
            })
            .then(cancelResponse => {
                expect(cancelResponse.status).toBe(200);
                expect(cancelResponse.body.data.status).toBe(AppointmentStatus.CANCELLED);

                const receivedDate = new Date(cancelResponse.body.data.cancelledAt).toISOString();
                expect(receivedDate).toBe(cancellationDate);
            });
    });
});
