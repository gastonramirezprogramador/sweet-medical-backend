const LocationModel = require("../models/locationModel");

class LocationRepository {
	getLocations() {
		return LocationModel.find()
			.then(locations => {
				return locations.map(location => location.toJSON());
			});
	}

	getLocationById(id) {
		return LocationModel.findById(id)
			.then(location => {
				return location ? location.toJSON() : null;
			});
	}

	createLocation(payload) {
		const newLocation = new LocationModel(payload);
		return newLocation.save()
			.then(location => {
				return location ? location.toJSON() : null;
			});
	}

	updateLocation(id, payload) {
		return LocationModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(location => {
				return location ? location.toJSON() : null;
			});
	}

	deleteLocation(id) {
		return LocationModel.findByIdAndDelete(id)
			.then(location => {
				return location ? location.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = LocationRepository;