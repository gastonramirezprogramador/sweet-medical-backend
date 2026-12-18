const ProviderModel = require("../models/providerModel");

class ProviderRepository {
	getProviders() {
		return ProviderModel.find()
			.then(providers => {
				return providers.map(provider => provider.toJSON());
			});
	}

	getProviderById(id) {
		return ProviderModel.findById(id)
			.then(provider => {
				return provider ? provider.toJSON() : null;
			});
	}

	createProvider(payload) {
		const newProvider = new ProviderModel(payload);
		return newProvider.save()
			.then(provider => {
				return provider ? provider.toJSON() : null;
			});
	}

	updateProvider(id, payload) {
		return ProviderModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(provider => {
				return provider ? provider.toJSON() : null;
			});
	}

	deleteProvider(id) {
		return ProviderModel.findByIdAndDelete(id)
			.then(provider => {
				return provider ? provider.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = ProviderRepository;