const SpecialtyModel = require('../models/specialtyModel');
class SpecialtyRepository {
	getSpecialties() {
		return SpecialtyModel.find()
			.then(specialties => {
				return specialties.map(specialty => specialty.toJSON());
			});
	}

	getSpecialtyById(id) {
		return SpecialtyModel.findById(id)
			.then(specialty => {
				return specialty ? specialty.toJSON() : null;
			});
	}

	createSpecialty(payload) {
		const newSpecialty = new SpecialtyModel(payload);
		return newSpecialty.save()
			.then(specialty => {
				return specialty ? specialty.toJSON() : null;
			});
	}

	updateSpecialty(id, payload) {
		return SpecialtyModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(specialty => {
				return specialty ? specialty.toJSON() : null;
			});
	}

	deleteSpecialty(id) {
		return SpecialtyModel.findByIdAndDelete(id)
			.then(specialty => {
				return specialty ? specialty.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = SpecialtyRepository;