const ProcedureModel = require('../models/procedureModel');

class ProcedureRepository {
	getProcedures() {
		return ProcedureModel.find()
			.then(procedures => {
				return procedures.map(procedure => procedure.toJSON());
			});
	}

	getProcedureById(id) {
		return ProcedureModel.findById(id)
			.then(procedure => {
				return procedure ? procedure.toJSON() : null;
			});
	}

	createProcedure(payload) {
		const newProcedure = new ProcedureModel(payload);
		return newProcedure.save()
			.then(procedure => {
				return procedure ? procedure.toJSON() : null;
			});
	}

	updateProcedure(id, payload) {
		return ProcedureModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(procedure => {
				return procedure ? procedure.toJSON() : null;
			});
	}

	deleteProcedure(id) {
		return ProcedureModel.findByIdAndDelete(id)
			.then(procedure => {
				return procedure ? procedure.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = ProcedureRepository;