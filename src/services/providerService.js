const ProviderRepository = require('../repositories/providerRepository');

class ProviderService {
	constructor({
		providerRepository = ProviderRepository.instance()
	} = {}) {
		this.providerRepository = providerRepository;
	}

	getProviders() {
		return this.providerRepository.getProviders();
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = ProviderService;