const { AppointmentStatus } = require('./AppointmentStatus');
const { AvailabilitySlot } = require('./AvailabilitySlot');
const { DayOfWeek } = require('./DayOfWeek');
const { DateTimeRange } = require('./shared/DateTimeRange');

const MINUTES = 60000;

// Genera slots virtuales a partir de disponibilidades médicas, descartando los
// que solapan con turnos ya reservados. Clase pura de dominio, sin dependencias.
class AppointmentSlotGenerator {
    static generate({
        doctors = [],
        availabilities = [],
        appointments = [],
        from,
        to,
        durationMinutes,
        locationId,
        service,
        referenceNow
    }) {
        const range = new DateTimeRange(from, to);
        const doctorsById = new Map(doctors.map(doctor => [AppointmentSlotGenerator.toId(doctor.id), doctor]));

        return availabilities.flatMap(availability => {
            const doctor = doctorsById.get(AppointmentSlotGenerator.toId(availability.doctorId));
            if (!doctor) {
                return [];
            }

            return AppointmentSlotGenerator.daysBetween(range.startsAt, range.endsAt)
                .filter(day => DayOfWeek.fromInt(day.getUTCDay()) === availability.dayOfWeek)
                .flatMap(day => AppointmentSlotGenerator.generateForAvailability({
                    day,
                    availability,
                    doctor,
                    range,
                    durationMinutes,
                    locationId,
                    appointments,
                    service,
                    referenceNow
                }));
        });
    }

    static generateForAvailability({ day, availability, doctor, range, durationMinutes, locationId, appointments, service, referenceNow }) {
        const slot = new AvailabilitySlot(availability);
        const startMinutes = slot.timeRange.startMin;
        const endMinutes = slot.timeRange.endMin;
        const results = [];

        for (let minutes = startMinutes; minutes + durationMinutes <= endMinutes; minutes += durationMinutes) {
            const startsAt = AppointmentSlotGenerator.dateAtUtcMinutes(day, minutes);
            const endsAt = new Date(startsAt.getTime() + durationMinutes * MINUTES);
            const candidateRange = new DateTimeRange(startsAt, endsAt);

            // El slot debe solapar con el rango, empezar dentro y no desbordarse.
            if (!range.overlaps(candidateRange) || !range.contains(startsAt) || candidateRange.endsAt > range.endsAt) {
                continue;
            }

            // Evitar slots en el pasado si hay fecha de referencia
            if (referenceNow && startsAt < referenceNow) {
                continue;
            }

            if (AppointmentSlotGenerator.overlapsAppointment(candidateRange, appointments, doctor.id)) {
                continue;
            }

            results.push({
                doctorId: AppointmentSlotGenerator.toId(doctor.id),
                availabilityId: AppointmentSlotGenerator.toId(availability.id),
                // Si el cliente filtró por sede la fuerza; si no, toma la primera del doctor.
                locationId: locationId || AppointmentSlotGenerator.toId(doctor.locations?.[0]?.id),
                startsAt: startsAt.toISOString(),
                endsAt: endsAt.toISOString(),
                service
            });
        }

        return results;
    }

    // Verifica solapamiento con turnos activos del mismo doctor usando la duración
    // embebida en cada turno (snapshot al momento de la reserva).
    static overlapsAppointment(candidateRange, appointments, doctorId) {
        return appointments.some(appointment => {
            if (appointment.status === AppointmentStatus.CANCELLED) {
                return false;
            }

            if (AppointmentSlotGenerator.toId(appointment.doctor?.id) !== AppointmentSlotGenerator.toId(doctorId)) {
                return false;
            }

            const durationMinutes = appointment.service?.durationMinutes;
            if (!durationMinutes) {
                return false;
            }

            const startsAt = new Date(appointment.startsAt);
            const endsAt = new Date(startsAt.getTime() + durationMinutes * MINUTES);
            return candidateRange.overlaps(new DateTimeRange(startsAt, endsAt));
        });
    }

    // Fechas UTC a medianoche, una por cada día entre from y to inclusive.
    static daysBetween(from, to) {
        const days = [];
        const cursor = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
        const last = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()));

        while (cursor <= last) {
            days.push(new Date(cursor.getTime()));
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }

        return days;
    }

    // Convierte minutos desde 00:00 UTC a una fecha sobre el día dado.
    static dateAtUtcMinutes(day, minutes) {
        const date = new Date(day.getTime());
        date.setUTCHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
        return date;
    }

    // Normaliza IDs a string para comparación consistente (ObjectId vs string).
    static toId(value) {
        return value?.toString();
    }
}

module.exports = { AppointmentSlotGenerator };
