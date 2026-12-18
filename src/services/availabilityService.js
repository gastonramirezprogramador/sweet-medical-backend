const AvailabilityRepository = require('../repositories/availabilityRepository');
const DoctorRepository = require('../repositories/doctorRepository');
const { AvailabilitySlot } = require('../domain/AvailabilitySlot');
const {
	AvailabilityNotFoundError,
	AvailabilityOverlapError,
	AvailabilityDoctorNotFoundError
} = require('../errors/availabilityErrors');

class AvailabilityService {
	constructor({
		availabilityRepository = AvailabilityRepository.instance(),
		doctorRepository = DoctorRepository.instance()
	} = {}) {
		this.availabilityRepository = availabilityRepository;
		this.doctorRepository = doctorRepository;
	}

	getAvailabilities(filters) {
		return this.availabilityRepository.getAvailabilities(filters);
	}

	getAvailabilityById(id) {
		return this.availabilityRepository
			.getAvailabilityById(id)
			.then(availability => this.ensureAvailabilityExists(id, availability));
	}

	createAvailability(payload) {
		return this.ensureDoctorExists(payload.doctorId)
			.then(() => this.assertAvailabilityDoesNotOverlap(payload))
			.then(() => this.availabilityRepository.createAvailability(payload));
	}

	updateAvailability(id, payload) {
		return this.availabilityRepository.getAvailabilityById(id)
			.then(current => this.ensureAvailabilityExists(id, current))
			.then(current => {
				const candidate = { ...current, ...payload, id };

				return this.ensureDoctorExists(candidate.doctorId)
					.then(() => this.assertAvailabilityDoesNotOverlap(candidate, id))
					.then(() => this.availabilityRepository.updateAvailability(id, payload));
			});
	}

	deleteAvailability(id) {
		return this.availabilityRepository
			.deleteAvailability(id)
			.then(availability => this.ensureAvailabilityExists(id, availability));
	}

	ensureAvailabilityExists(id, availability) {
		if (!availability) {
			throw new AvailabilityNotFoundError(id);
		}

		return availability;
	}

	ensureDoctorExists(doctorId) {
		return this.doctorRepository.getDoctorById(doctorId)
			.then(doctor => {
				if (!doctor) {
					throw new AvailabilityDoctorNotFoundError(doctorId);
				}
			});
	}

	assertAvailabilityDoesNotOverlap(candidate, ignoredId = null) {
		return this.availabilityRepository.getAvailabilities({ doctorId: candidate.doctorId })
			.then(availabilities => {
				const candidateSlot = new AvailabilitySlot(candidate);
				const overlaps = availabilities.some(availability => availability.id !== ignoredId
					&& candidateSlot.overlaps(new AvailabilitySlot(availability)));

				if (overlaps) {
					throw new AvailabilityOverlapError();
				}
			});
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = AvailabilityService;
