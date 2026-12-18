const AvailabilityModel = require('../models/availabilityModel');

class AvailabilityRepository {
	// DoctorIds usa $in para una sola consulta (evita N+1). Soporta también
	// el filtro singular doctorId por compatibilidad con el resto del código.
	getAvailabilities(filters = {}) {
		const query = {};

		if (filters.doctorIds?.length) {
			query.doctorId = { $in: filters.doctorIds };
		} else if (filters.doctorId) {
			query.doctorId = filters.doctorId;
		}

		return AvailabilityModel.find(query)
			.then(availabilities => {
				return availabilities.map(availability => availability.toJSON());
			});
	}

	getAvailabilityById(id) {
		return AvailabilityModel.findById(id)
			.then(availability => {
				return availability ? availability.toJSON() : null;
			});
	}

	createAvailability(payload) {
		const newAvailability = new AvailabilityModel(payload);
		return newAvailability.save()
			.then(availability => AvailabilityModel.findById(availability._id))
			.then(availability => availability ? availability.toJSON() : null);
	}

	updateAvailability(id, payload) {
		return AvailabilityModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(availability => {
				return availability ? availability.toJSON() : null;
			});
	}

	deleteAvailability(id) {
		return AvailabilityModel.findByIdAndDelete(id)
			.then(availability => {
				return availability ? availability.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = AvailabilityRepository;
