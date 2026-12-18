const AvailabilityService = require('../services/availabilityService');
const { availabilitySchema, availabilityUpdateSchema } = require('../validators/availability');

class AvailabilityController {
    constructor({
        availabilityService = AvailabilityService.instance()
    } = {}) {
        this.availabilityService = availabilityService;
    }

    getAvailabilities(req, res) {
        return this.availabilityService
            .getAvailabilities(req.query)
            .then(availabilities => res.status(200).json(availabilities))
    }

    getAvailabilityById(req, res) {
        return this.availabilityService
            .getAvailabilityById(req.params.id)
            .then(availability => res.status(200).json(availability))
    }

    createAvailability(req, res) {
        return availabilitySchema.parseAsync(req.body)
            .then(payload => this.availabilityService.createAvailability(payload))
            .then(availability => res.status(201).json(availability))
    }

    updateAvailability(req, res) {
        return availabilityUpdateSchema.parseAsync(req.body)
            .then(payload => this.availabilityService.updateAvailability(req.params.id, payload))
            .then(availability => res.status(200).json(availability))
    }

    deleteAvailability(req, res) {
        return this.availabilityService
            .deleteAvailability(req.params.id)
            .then(availability => res.status(200).json(availability))
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = AvailabilityController;
