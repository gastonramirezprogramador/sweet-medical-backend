class AppointmentError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class AppointmentValidationError extends AppointmentError {
	constructor(message) {
		super(400, message);
	}
}

class AppointmentAlreadyCancelledError extends AppointmentError {
	constructor() {
		super(422, 'El turno ya fue cancelado');
	}
}

class AppointmentTimeLimitExceededError extends AppointmentError {
	constructor() {
		super(422, 'La baja de turno debe hacerse con mas de una hora de anticipacion');
	}
}

class AppointmentAvailabilityError extends AppointmentError {
	constructor(message = 'El medico no posee disponibilidad en el horario solicitado') {
		super(409, message);
	}
}

class AppointmentNotFoundError extends AppointmentError {
	constructor(id) {
		super(404, `No se encontró el turno con ID: ${id}`);
	}
}

class AppointmentInvalidStateError extends AppointmentError {
	constructor(message) {
		super(422, message);
	}
}

module.exports = {
	AppointmentValidationError,
	AppointmentAlreadyCancelledError,
	AppointmentTimeLimitExceededError,
	AppointmentAvailabilityError,
	AppointmentNotFoundError,
	AppointmentInvalidStateError
};