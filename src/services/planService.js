const PlanRepository = require('../repositories/planRepository');

class PlanService {
	constructor({
		planRepository = PlanRepository.instance()
	} = {}) {
		this.planRepository = planRepository;
	}

	getPlans() {
		return this.planRepository.getPlans();
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = PlanService;