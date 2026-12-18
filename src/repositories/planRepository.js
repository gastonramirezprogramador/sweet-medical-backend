const PlanModel = require("../models/planModel");

class PlanRepository {
	getPlans() {
		return PlanModel.find()
			.then(plans => {
				return plans.map(plan => plan.toJSON());
			});
	}

	getPlanById(id) {
		return PlanModel.findById(id)
			.then(plan => {
				return plan ? plan.toJSON() : null;
			});
	}

	createPlan(payload) {
		const newPlan = new PlanModel(payload);
		return newPlan.save()
			.then(plan => {
				return plan ? plan.toJSON() : null;
			});
	}

	updatePlan(id, payload) {
		return PlanModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(plan => {
				return plan ? plan.toJSON() : null;
			});
	}

	deletePlan(id) {
		return PlanModel.findByIdAndDelete(id)
			.then(plan => {
				return plan ? plan.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = PlanRepository;