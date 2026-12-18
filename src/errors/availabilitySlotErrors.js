class AvailabilitySlotError extends Error {
	constructor(status, message) {
		super(message);
		this.name = this.constructor.name;
		this.status = status;
	}
}

class AvailabilitySlotValidationError extends AvailabilitySlotError {
	constructor(message) {
		super(400, message);
	}
}

module.exports = { AvailabilitySlotValidationError };
