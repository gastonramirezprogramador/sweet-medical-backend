const { TimeRangeError } = require('../../errors/timeRangeErrors');

class DateTimeRange {
    constructor(startsAt, endsAt) {
        this.startsAt = DateTimeRange.toDate(startsAt, 'startsAt');
        this.endsAt = DateTimeRange.toDate(endsAt, 'endsAt');

        if (this.startsAt >= this.endsAt) {
            throw new TimeRangeError('La fecha de inicio debe ser anterior a la de fin');
        }
    }

    contains(instant) {
        const compared = DateTimeRange.toDate(instant, 'instant');
        return compared >= this.startsAt && compared < this.endsAt;
    }

    overlaps(other) {
        return this.startsAt < other.endsAt && this.endsAt > other.startsAt;
    }

    static toDate(value, fieldName) {
        const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value);

        if (Number.isNaN(parsed.getTime())) {
            throw new TimeRangeError(`Fecha inválida para ${fieldName}`);
        }

        return parsed;
    }
}

module.exports = { DateTimeRange };
