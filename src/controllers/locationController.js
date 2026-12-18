const LocationService = require('../services/locationService');

class LocationController {
	constructor({
		locationService = LocationService.instance()
	} = {}) {
		this.locationService = locationService;
	}

	getLocations(req, res) {
		return this.locationService
			.getLocations()
			.then(locations => res.status(200).json(locations))
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = LocationController;
