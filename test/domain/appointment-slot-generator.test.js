const { describe, expect, test } = require('@jest/globals');
const { AppointmentSlotGenerator } = require('../../src/domain/AppointmentSlotGenerator');
const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');
const { DayOfWeek } = require('../../src/domain/DayOfWeek');

// Tests unitarios: generación de slots por duración, exclusión de turnos
// ocupados e inclusión de slots solapados con turnos cancelados.
describe('AppointmentSlotGenerator', () => {
    const doctor = {
        id: 'doctor-1',
        locations: ['location-1']
    };

    const availability = {
        id: 'availability-1',
        doctorId: 'doctor-1',
        dayOfWeek: DayOfWeek.MONDAY,
        hourFrom: '09:00',
        hourTo: '12:00'
    };

    test('generates virtual slots by duration within availability and range bounds', () => {
        const slots = AppointmentSlotGenerator.generate({
            doctors: [doctor],
            availabilities: [availability],
            appointments: [],
            from: '2026-05-11T09:30:00.000Z',
            to: '2026-05-11T12:00:00.000Z',
            durationMinutes: 60,
            locationId: 'location-1',
            service: { type: 'specialty', id: 'specialty-1' }
        });

        expect(slots.map(slot => slot.startsAt)).toEqual([
            '2026-05-11T10:00:00.000Z',
            '2026-05-11T11:00:00.000Z'
        ]);
        expect(slots[0]).toMatchObject({
            doctorId: 'doctor-1',
            availabilityId: 'availability-1',
            locationId: 'location-1'
        });
    });

    test('excludes slots overlapping non-cancelled appointments', () => {
        const slots = AppointmentSlotGenerator.generate({
            doctors: [doctor],
            availabilities: [availability],
            appointments: [{
                doctor: { id: 'doctor-1' },
                service: { id: 'procedure-1', durationMinutes: 60 },
                startsAt: '2026-05-11T10:00:00.000Z',
                status: AppointmentStatus.SCHEDULED
            }],
            from: '2026-05-11T09:00:00.000Z',
            to: '2026-05-11T12:00:00.000Z',
            durationMinutes: 60,
            locationId: 'location-1'
        });

        expect(slots.map(slot => slot.startsAt)).toEqual([
            '2026-05-11T09:00:00.000Z',
            '2026-05-11T11:00:00.000Z'
        ]);
    });

    test('does not exclude slots overlapping cancelled appointments', () => {
        const slots = AppointmentSlotGenerator.generate({
            doctors: [doctor],
            availabilities: [availability],
            appointments: [{
                doctor: { id: 'doctor-1' },
                service: { id: 'procedure-1', durationMinutes: 60 },
                startsAt: '2026-05-11T10:00:00.000Z',
                status: AppointmentStatus.CANCELLED
            }],
            from: '2026-05-11T09:00:00.000Z',
            to: '2026-05-11T12:00:00.000Z',
            durationMinutes: 60,
            locationId: 'location-1'
        });

        expect(slots).toHaveLength(3);
    });
});
