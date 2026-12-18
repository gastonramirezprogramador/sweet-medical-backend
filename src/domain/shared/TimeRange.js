const { TimeRangeError } = require('../../errors/timeRangeErrors');

class TimeRange {
    constructor(hourFrom, hourTo) {
        this.hourFrom = hourFrom;
        this.hourTo = hourTo;
        this._startMin = TimeRange.toMinutes(hourFrom);
        this._endMin = TimeRange.toMinutes(hourTo);

        if (this._startMin >= this._endMin) {
            throw new TimeRangeError('La hora de inicio debe ser anterior a la de fin');
        }
    }

    get startMin() { return this._startMin; }
    get endMin() { return this._endMin; }

    contains(minutes) {
        return minutes >= this._startMin && minutes < this._endMin;
    }

    overlaps(other) {
        return this._startMin < other._endMin && this._endMin > other._startMin;
    }

    static fromDate(date) {
        const hours = date.getUTCHours();
        const minutes = date.getUTCMinutes();
        return hours * 60 + minutes;
    }

    /**
     * Convierte un string "HH:mm" a minutos totales desde el inicio del día.
     * Ejemplo: "01:30" -> 90 minutos.
     */
    static toMinutes(value, fieldName) {
        if (typeof value !== 'string' || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(value)) {
            throw new TimeRangeError(`Formato de hora inválido para ${fieldName}. Debe ser HH:mm`);
        }

        const [hours, minutes] = value.split(':').map(Number);
        return hours * 60 + minutes;
    }
}

module.exports = { TimeRange };