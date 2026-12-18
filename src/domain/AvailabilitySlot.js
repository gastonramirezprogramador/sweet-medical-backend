const { TimeRange } = require('./shared/TimeRange');
const { AvailabilitySlotValidationError } = require('../errors/availabilitySlotErrors');

class AvailabilitySlot {
    constructor({ id, doctorId, dayOfWeek, hourFrom, hourTo }) {
        if (!doctorId) {
            throw new AvailabilitySlotValidationError('El doctorId es obligatorio');
        }
        if (!dayOfWeek) {
            throw new AvailabilitySlotValidationError('El día de la semana es obligatorio');
        }

        this.id = id;
        this.doctorId = doctorId;
        this.dayOfWeek = dayOfWeek;
        this.timeRange = new TimeRange(hourFrom, hourTo);
    }

    update({ doctorId, dayOfWeek, hourFrom, hourTo }) {
        return new AvailabilitySlot({
            id: this.id,
            doctorId: doctorId || this.doctorId,
            dayOfWeek: dayOfWeek || this.dayOfWeek,
            hourFrom: hourFrom || this.timeRange.hourFrom,
            hourTo: hourTo || this.timeRange.hourTo
        });
    }

    includes(day, hour) {
        const minutes = TimeRange.toMinutes(hour, 'hour');
        return this.dayOfWeek === day && this.timeRange.contains(minutes);
    }

    overlaps(other) {
        return this.dayOfWeek === other.dayOfWeek && this.timeRange.overlaps(other.timeRange)
    }

    allows(day, startDate, durationMinutes) {
        if (this.dayOfWeek !== day){
            return false;
        }

        const startMins = TimeRange.fromDate(startDate);
        const endMins = startMins + durationMinutes;

        return startMins >= this.timeRange.startMin && endMins <= this.timeRange.endMin;
    }

    toPrimitives() {
        return {
            id: this.id,
            doctorId: this.doctorId,
            dayOfWeek: this.dayOfWeek,
            hourFrom: this.timeRange.hourFrom,
            hourTo: this.timeRange.hourTo
        };
    }
}

module.exports = { AvailabilitySlot };