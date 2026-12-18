const { describe, expect, test } = require('@jest/globals');

jest.mock('../../src/models/appointmentModel', () => ({
    find: jest.fn(() => ({
        sort: jest.fn(() => Promise.resolve([]))
    }))
}));

const AppointmentModel = require('../../src/models/appointmentModel');
const AppointmentRepository = require('../../src/repositories/appointmentRepository');
const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');

describe('AppointmentRepository.getAppointments overlap search', () => {
    test('fetches possible overlaps that start before the search end and may end after the search start', () => {
        const repository = new AppointmentRepository();

        return repository.getAppointments({
            doctorIds: ['doctor-1'],
            from: '2026-05-11T09:00:00.000Z',
            to: '2026-05-11T12:00:00.000Z',
            maxDurationMinutes: 60,
            overlapsRange: true,
            excludeStatus: AppointmentStatus.CANCELLED
        }).then(() => {
            expect(AppointmentModel.find).toHaveBeenCalledWith({
                'doctor.id': { $in: ['doctor-1'] },
                startsAt: {
                    $lt: new Date('2026-05-11T12:00:00.000Z'),
                    $gt: new Date('2026-05-11T08:00:00.000Z')
                },
                status: { $ne: AppointmentStatus.CANCELLED }
            });
        });
    });
});
