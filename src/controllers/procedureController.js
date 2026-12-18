const ProcedureService = require('../services/procedureService');

class ProcedureController {
	constructor({
		procedureService = ProcedureService.instance()
	} = {}) {
		this.procedureService = procedureService;
	}

	getProcedures(req, res) {
		return this.procedureService
			.getProcedures()
			.then(procedures => res.status(200).json(procedures))
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = ProcedureController;
