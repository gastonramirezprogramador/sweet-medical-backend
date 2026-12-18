const PlanService = require('../services/planService');

class PlanController {
	constructor({
		planService = PlanService.instance()
	} = {}) {
		this.planService = planService;
	}

	getPlans(req, res) {
		return this.planService
			.getPlans()
			.then(plans => res.status(200).json(plans))
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = PlanController;
