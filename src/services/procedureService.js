const ProcedureRepository = require('../repositories/procedureRepository');

class ProcedureService {
	constructor({
		procedureRepository = ProcedureRepository.instance()
	} = {}) {
		this.procedureRepository = procedureRepository;
	}

	getProcedures() {
		return this.procedureRepository.getProcedures();
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = ProcedureService;