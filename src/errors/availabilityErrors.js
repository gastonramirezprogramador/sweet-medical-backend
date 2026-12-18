class AvailabilityError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class AvailabilityNotFoundError extends AvailabilityError {
	constructor(id) {
		super(404, `No se encontro la disponibilidad con ID: ${id}`);
	}
}

class AvailabilityOverlapError extends AvailabilityError {
	constructor() {
		super(409, 'La disponibilidad se superpone con otra disponibilidad del medico');
	}
}

class AvailabilityDoctorNotFoundError extends AvailabilityError {
	constructor(doctorId) {
		super(404, `No se encontro el medico con ID: ${doctorId}`);
	}
}

module.exports = {
	AvailabilityNotFoundError,
	AvailabilityOverlapError,
	AvailabilityDoctorNotFoundError
};
