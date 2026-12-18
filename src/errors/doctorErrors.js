
class DoctorError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class DoctorNotFoundError extends DoctorError {
	constructor(id) {
		super(404, `No se encontro el medico con ID: ${id}`);
	}
}

class DoctorAlreadyExistsError extends DoctorError {
	constructor(tuition) {
		super(409, `El medico con matricula ${tuition} ya existe`);
	}
}

class DoctorMissingFieldsError extends DoctorError {
	constructor(payload) {
		const fields = ['user', 'tuition', 'name'].filter(field => !payload[field]);
		super(400, `Faltan los siguientes campos: ${fields.join(', ')}.`);
	}
}

class DoctorIncorrectUser extends DoctorError{
	constructor(userId) {
		super(404, `El userId ${userId} no pertenece al médico ingresado`);
	}
}

module.exports = {
	DoctorNotFoundError,
	DoctorAlreadyExistsError,
	DoctorMissingFieldsError,
	DoctorIncorrectUser
};