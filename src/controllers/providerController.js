const ProviderService = require('../services/providerService');

class ProviderController {
	constructor({
		providerService = ProviderService.instance()
	} = {}) {
		this.providerService = providerService;
	}

	getProviders(req, res) {
		return this.providerService
			.getProviders()
			.then(providers => res.status(200).json(providers))
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = ProviderController;
