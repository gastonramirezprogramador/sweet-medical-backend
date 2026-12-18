const { AppointmentStatus } = require('./AppointmentStatus');
const {
    AppointmentValidationError,
    AppointmentAlreadyCancelledError,
    AppointmentTimeLimitExceededError,
    AppointmentInvalidStateError
} = require('../errors/appointmentErrors');

class Appointment {
    constructor({
        id,
        doctor,
        patient,
        availabilityId,
        location,
        service,
        startsAt,
        costs,
        status = AppointmentStatus.SCHEDULED,
        cancelledAt = null,
        cancelReason = null
    }) {
        if (!doctor?.id) {
            throw new AppointmentValidationError('El doctor es obligatorio');
        }

        if (!patient?.id) {
            throw new AppointmentValidationError('El paciente es obligatorio');
        }

        if (!availabilityId) {
            throw new AppointmentValidationError('El availabilityId es obligatorio');
        }

        this.id = id;
        this.doctor = doctor;
        this.patient = patient;
        this.availabilityId = availabilityId;
        this.location = location;
        this.service = service;
        this.costs = costs;
        this.startsAt = new Date(startsAt);
        this.status = status;
        this.cancelledAt = cancelledAt ? new Date(cancelledAt) : null;
        this.cancelReason = cancelReason || null;

        if (Number.isNaN(this.startsAt.getTime())) {
            throw new AppointmentValidationError('Fecha de inicio inválida');
        }
    }

    cancel(reason = '', cancelledAt = new Date()) {
        if (this.status === AppointmentStatus.CANCELLED) {
            throw new AppointmentAlreadyCancelledError();
        }

        const effectiveCancelledAt = new Date(cancelledAt);

        const oneHourInMs = 60 * 60 * 1000;
        const diff = this.startsAt.getTime() - effectiveCancelledAt.getTime();

        if (diff <= oneHourInMs) {
            throw new AppointmentTimeLimitExceededError();
        }

		return new Appointment({
			id: this.id,
			doctor: this.doctor,
			patient: this.patient,
			availabilityId: this.availabilityId,
			location: this.location,
			service: this.service,
			costs: this.costs,
			startsAt: this.startsAt,
			status: AppointmentStatus.CANCELLED,
			cancelledAt: effectiveCancelledAt,
			cancelReason: reason
		});
	}

	cancelByDoctor(reason) {
        if (!reason) {
            throw new AppointmentValidationError('El motivo de cancelación es obligatorio');
        }
        return this.cancel(reason);
    }

    confirm() {
        if (this.status === AppointmentStatus.CANCELLED) {
            throw new AppointmentAlreadyCancelledError();
        }

        if (this.status === AppointmentStatus.COMPLETED) {
            throw new AppointmentInvalidStateError('El turno ya fue realizado');
        }

        if (this.status === AppointmentStatus.CONFIRMED) {
            throw new AppointmentInvalidStateError('El turno ya está confirmado');
        }

        return new Appointment({
            id: this.id,
            doctor: this.doctor,
            patient: this.patient,
            availabilityId: this.availabilityId,
            location: this.location,
            service: this.service,
            costs: this.costs,
            startsAt: this.startsAt,
            status: AppointmentStatus.CONFIRMED,
            cancelledAt: this.cancelledAt,
            cancelReason: this.cancelReason
        });
    }

    complete() {
        if (this.status === AppointmentStatus.CANCELLED) {
            throw new AppointmentAlreadyCancelledError();
        }

        if (this.status === AppointmentStatus.COMPLETED) {
            throw new AppointmentInvalidStateError('El turno ya fue realizado');
        }

        return new Appointment({
            id: this.id,
            doctor: this.doctor,
            patient: this.patient,
            availabilityId: this.availabilityId,
            location: this.location,
            service: this.service,
            costs: this.costs,
            startsAt: this.startsAt,
            status: AppointmentStatus.COMPLETED,
            cancelledAt: this.cancelledAt,
            cancelReason: this.cancelReason
        });
    }

	reschedule(newDate) {
		if (this.status === AppointmentStatus.CANCELLED) {
			throw new AppointmentAlreadyCancelledError();
		}

		if (this.status === AppointmentStatus.COMPLETED) {
			throw new AppointmentInvalidStateError('No se puede reprogramar un turno ya realizado');
		}

		const cancelled = this.cancel('Reprogramación de turno');

		return new Appointment({
			id: this.id,
			doctor: this.doctor,
			patient: this.patient,
			availabilityId: this.availabilityId,
			location: this.location,
			service: this.service,
			costs: this.costs,
			startsAt: newDate,
			status: AppointmentStatus.CANCELLED,
			cancelledAt: cancelled.cancelledAt,
			cancelReason: cancelled.cancelReason
		});
	}

    toPrimitives() {
        return {
            id: this.id,
            doctor: this.doctor,
            patient: this.patient,
            availabilityId: this.availabilityId,
            location: this.location,
            service: this.service,
            costs: this.costs,
            startsAt: this.startsAt.toISOString(),
            status: this.status,
            cancelledAt: this.cancelledAt ? this.cancelledAt.toISOString() : null,
            cancelReason: this.cancelReason || ''
        };
    }
}

module.exports = { Appointment };
