const LocationRepository = require('../repositories/locationRepository');

class LocationService {
	constructor({
		locationRepository = LocationRepository.instance()
	} = {}) {
		this.locationRepository = locationRepository;
	}

	getLocations() {
		return this.locationRepository.getLocations();
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = LocationService;