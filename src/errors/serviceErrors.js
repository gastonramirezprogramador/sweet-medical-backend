class ServiceError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class ServiceNotFoundError extends ServiceError {
	constructor(id) {
		super(404, `No se encontro el servicio con ID: ${id}`);
	}
}

module.exports = {
    ServiceNotFoundError
};