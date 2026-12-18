class UserError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class UserNotFoundError extends UserError {
	constructor(id) {
		super(404, `No se encontro el usuario con ID: ${id}`);
	}
}

class UserNotFoundByUsernameError extends UserError {
	constructor(username) {
		super(404, `No se encontro el usuario con nombre de usuario: ${username}`);
	}
}

class UserInvalidLoginError extends UserError {
	constructor() {
		super(401, `Las credenciales ingresadas son invalidas`);
	}
}

class UserUnauthenticatedError extends UserError {
    constructor() {
        super(401, 'Usuario no autenticado');
    }
}


class UserAlreadyExistsError extends UserError {
	constructor(username) {
		super(409, `Ya existe un usuario con el nombre de usuario: ${username}. Usá userId para vincularlo.`);
	}
}

module.exports = {
    UserNotFoundError,
	UserNotFoundByUsernameError,
	UserInvalidLoginError,
	UserUnauthenticatedError,
	UserAlreadyExistsError
};