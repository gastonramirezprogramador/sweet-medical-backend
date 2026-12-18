const { Appointment } = require('../../src/domain/Appointment');
const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');

describe('Appointment domain entity', () => {
	let appointmentData;
	let appointmentDateObj;

	beforeEach(() => {
        jest.useFakeTimers();

		const mockNow = new Date('2026-05-12T10:00:00.000Z');
        jest.setSystemTime(mockNow);

		appointmentDateObj = new Date(mockNow);
        appointmentDateObj.setDate(mockNow.getDate() + 10);
        appointmentDateObj.setHours(10, 15, 0, 0);

		appointmentData = {
            id: '1',
            doctor: { id: '1', name: 'Dr Test', tuition: 'MP-1' },
            patient: { id: '1', name: 'Patient Test', dni: '12345678' },
            availabilityId: '1',
            location: { id: '1', name: 'Sede', address: 'Calle 1' },
            procedure: { id: '1', name: 'Consulta', code: 'CON-1', durationMinutes: 30, procedureFee: 1000 },
            startsAt: appointmentDateObj.toISOString()
        };
    });

	afterEach(() => {
        jest.useRealTimers();
    });

	test('allows cancellation when more than one hour remains before start', () => {
		const appointment = new Appointment(appointmentData);

		const cancellationDateObj = new Date(appointmentDateObj);
		cancellationDateObj.setMinutes(cancellationDateObj.getMinutes() - 90); // NOTE: cancellationDate: 1 hora y media antes del turno
		const cancellationDateStr = cancellationDateObj.toISOString();

		// NOTE: Simulo que estamos en la hora establecida para la cancelación
		jest.setSystemTime(cancellationDateObj);

		const cancelled = appointment.cancel("Cambio de Turno", cancellationDateStr);

		expect(cancelled.status).toBe(AppointmentStatus.CANCELLED);
		expect(cancelled.cancelledAt.toISOString()).toBe(cancellationDateStr);
	});

	test('rejects cancellation when one hour or less remains before start', () => {
		const appointment = new Appointment(appointmentData);

		const cancellationDateObj = new Date(appointmentDateObj);
		cancellationDateObj.setMinutes(cancellationDateObj.getMinutes() - 30); // NOTE: cancellationDate: media hora antes del turno
		const cancellationDateStr = cancellationDateObj.toISOString();

		// NOTE: Simulo que estamos en la hora establecida para la cancelación
		jest.setSystemTime(cancellationDateObj);

		expect(() => {
			appointment.cancel("Cambio de Turno", cancellationDateStr);
		}).toThrow(/mas de una hora/);
	});
});
