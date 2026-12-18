class AuthError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class AuthMissingTokenError extends AuthError {
    constructor(message = "No se proporcionó un token de autenticación.") {
        super(401, message);
    }
}

class AuthInvalidTokenError extends AuthError {
    constructor(message = "El token de autenticación es inválido.") {
        super(401, message);
    }
}

class AuthExpiredTokenError extends AuthError {
    constructor(message = "El token de autenticación ha expirado.") {
        super(401, message);
    }
}

class AuthForbiddenError extends AuthError {
    constructor(message = "No tenés permisos para acceder a este recurso.") {
        super(403, message);
    }
}

class AuthResetTokenInvalidError extends AuthError {
    constructor(message = "El token de recuperación es inválido o ha expirado.") {
        super(400, message);
    }
}

module.exports = {
	AuthError,
    AuthMissingTokenError,
    AuthInvalidTokenError,
    AuthExpiredTokenError,
    AuthForbiddenError,
    AuthResetTokenInvalidError
};