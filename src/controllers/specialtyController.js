const SpecialtyService = require('../services/specialtyService');

class SpecialtyController {
	constructor({
		specialtyService = SpecialtyService.instance()
	} = {}) {
		this.specialtyService = specialtyService;
	}

	getSpecialties(req, res) {
		return this.specialtyService
			.getSpecialties()
			.then(specialties => res.status(200).json(specialties))
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = SpecialtyController;
