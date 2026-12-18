const SpecialtyRepository = require('../repositories/specialtyRepository');

class SpecialtyService {
	constructor({
		specialtyRepository = SpecialtyRepository.instance()
	} = {}) {
		this.specialtyRepository = specialtyRepository;
	}

	getSpecialties() {
		return this.specialtyRepository.getSpecialties();
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = SpecialtyService;