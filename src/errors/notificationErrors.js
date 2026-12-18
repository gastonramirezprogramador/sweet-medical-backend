class NotificationError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class NotificationNotFoundError extends NotificationError {
	constructor(id) {
		super(404, `Notificacion con id ${id} no encontrada`);
	}
}

class NotificationAlreadyReadError extends NotificationError {
	constructor() {
		super(422, 'La notificacion ya fue leida');
	}
}

class NotificationAlreadyUnreadError extends NotificationError {
	constructor() {
		super(422, 'La notificacion ya estaba sin leer');
	}
}

module.exports = {
	NotificationNotFoundError,
	NotificationAlreadyReadError,
	NotificationAlreadyUnreadError
};
