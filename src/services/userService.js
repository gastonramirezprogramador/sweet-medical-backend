const { UserNotFoundError } = require('../errors/userErrors');
const UserRepository = require('../repositories/userRepository');
const DoctorService = require('./doctorService');
const PatientService = require('./patientService');

class UserService {
	constructor({
		userRepository = UserRepository.instance(),
		doctorService = DoctorService.instance(),
		patientService = PatientService.instance()
	} = {}) {
		this.userRepository = userRepository;
		this.doctorService = doctorService;
		this.patientService = patientService;
	}

	getUsers() {
		return this.userRepository.getUsers();
	}

	getUserById(id) {
		return this.userRepository.getUserById(id)
			.then(user => this.validateUserExists(id, user));
	}

	getCurrentUserProfile(userId) {
		return Promise.all([
			this.getUserById(userId),
			this.doctorService.getDoctorByUserId(userId),
			this.patientService.getPatientByUserId(userId)
		]).then(([user, doctor, patient]) => ({
			...user,
			doctorId: doctor?.id ?? null,
			patientId: patient?.id ?? null
		}));
	}

	validateUserExists(id, user) {
		if (!user) {
			throw new UserNotFoundError(id);
		}

		return user;
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = UserService;