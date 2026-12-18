class PatientError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class PatientValidationError extends PatientError {
    constructor(message) {
        super(400, message);
    }
}

class PatientAlreadyExistsError extends PatientError{
    constructor(dni) {
		super(409, `El paciente con dni ${dni} ya existe`);
	}
}

class PatientMissingFieldsError extends PatientError{
    constructor(payload) {
		const fields = ['userId', 'dni', 'name', 'providerId', 'planId'].filter(field => !payload[field]);
		super(400, `Faltan los siguientes campos: ${fields.join(', ')}.`);
	}
}

class PatientNotFoundError extends PatientError{
    constructor(id) {
        super(404, `No se encontro el paciente con ID: ${id}`);
    }
}

module.exports = {
	PatientValidationError,
	PatientAlreadyExistsError,
	PatientMissingFieldsError,
	PatientNotFoundError
}