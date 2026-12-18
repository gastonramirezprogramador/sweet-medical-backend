const { describe, expect, test } = require('@jest/globals');
const { AvailabilitySlot } = require('../../src/domain/AvailabilitySlot');
const { DayOfWeek } = require('../../src/domain/DayOfWeek');

describe('AvailabilitySlot', () => {
    test('should detect appointments contained within the availability range on the same day', () => {
        const morning = new AvailabilitySlot({
            id: '1',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '09:00',
            hourTo: '12:00'
        });

        // Case: Appointment is fully inside (Monday 09:00 to 10:00)
        expect(morning.allows(DayOfWeek.MONDAY, new Date('2026-05-11T09:00:00.000Z'), 60)).toBe(true);

        // Case: Appointment ends exactly at the limit (Monday 11:00 to 12:00)
        expect(morning.allows(DayOfWeek.MONDAY, new Date('2026-05-11T11:00:00.000Z'), 60)).toBe(true);
        
        // Case: Appointment exceeds the limit (Monday 11:30 to 12:30)
        expect(morning.allows(DayOfWeek.MONDAY, new Date('2026-05-11T11:30:00.000Z'), 60)).toBe(false);

        // Case: Correct time but wrong day of the week (Tuesday)
        expect(morning.allows(DayOfWeek.TUESDAY, new Date('2026-05-12T09:00:00.000Z'), 60)).toBe(false);
    });

    test('should detect overlapping time ranges on the same day', () => {
        const morning = new AvailabilitySlot({
            id: '1',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '09:00',
            hourTo: '12:00'
        });

        const lateMorning = new AvailabilitySlot({
            id: '2',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '11:00',
            hourTo: '13:00'
        });

        expect(morning.overlaps(lateMorning)).toBe(true);
        expect(lateMorning.overlaps(morning)).toBe(true);
    });

    test('should not overlap if days of the week are different', () => {
        const mondayMorning = new AvailabilitySlot({
            id: '1',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '09:00',
            hourTo: '12:00'
        });

        const tuesdayMorning = new AvailabilitySlot({
            id: '2',
            doctorId: '1',
            dayOfWeek: DayOfWeek.TUESDAY,
            hourFrom: '09:00',
            hourTo: '12:00'
        });

        expect(mondayMorning.overlaps(tuesdayMorning)).toBe(false);
    });

    test('should not overlap adjacent time ranges (where one ends and the next starts)', () => {
        const morning = new AvailabilitySlot({
            id: '1',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '09:00',
            hourTo: '12:00'
        });

        const afternoon = new AvailabilitySlot({
            id: '2',
            doctorId: '1',
            dayOfWeek: DayOfWeek.MONDAY,
            hourFrom: '12:00',
            hourTo: '14:00'
        });

        expect(morning.overlaps(afternoon)).toBe(false);
        expect(afternoon.overlaps(morning)).toBe(false);
    });
});