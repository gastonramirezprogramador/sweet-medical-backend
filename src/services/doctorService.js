const DoctorRepository = require('../repositories/doctorRepository');
const SpecialtyRepository = require('../repositories/specialtyRepository');
const ProcedureRepository = require('../repositories/procedureRepository');
const AppointmentRepository = require('../repositories/appointmentRepository');
const AvailabilityRepository = require('../repositories/availabilityRepository');
const AppointmentService = require('./appointmentService');
const UserRepository = require('../repositories/userRepository');
const Crypt = require('../domain/shared/Crypt');
const { Role } = require('../domain/Role');

const { DoctorAlreadyExistsError, DoctorMissingFieldsError, DoctorNotFoundError, DoctorIncorrectUser } = require('../errors/doctorErrors');
const { ServiceNotFoundError } = require('../errors/serviceErrors');
const { AppointmentNotFoundError } = require('../errors/appointmentErrors');

class DoctorService {
	constructor({
		doctorRepository = DoctorRepository.instance(),
    	specialtyRepository = SpecialtyRepository.instance(),
    	procedureRepository = ProcedureRepository.instance(),
		appointmentRepository = AppointmentRepository.instance(),
		availabilityRepository = AvailabilityRepository.instance(),
		appointmentService = AppointmentService.instance(),
		userRepository = UserRepository.instance()
	} = {}) {
		this.doctorRepository = doctorRepository;
		this.specialtyRepository = specialtyRepository;
		this.procedureRepository = procedureRepository;
		this.appointmentRepository = appointmentRepository;
		this.availabilityRepository = availabilityRepository;
		this.appointmentService = appointmentService;
		this.userRepository = userRepository;
	}

	getDoctors() {
		return this.doctorRepository.getDoctors();
	}

	getDoctorById(id) {
		return this.doctorRepository.getDoctorById(id)
			.then(doctor => this.validateDoctorExists(id, doctor));
	}

	getDoctorByUserId(userId) {
		return this.doctorRepository.getDoctorByUserId(userId);
	}

	createDoctor(payload){
		if (!payload.tuition || !payload.name || !payload.username) {
			return Promise.reject(new DoctorMissingFieldsError(payload));
		}

		return this.doctorRepository.getDoctorByTuition(payload.tuition)
			.then(doctor => {
				if (doctor) {
					throw new DoctorAlreadyExistsError(payload.tuition);
				}
				return this.resolveUserId(payload);
			})
			.then(userId => {
				return this.doctorRepository.createDoctor({ ...payload, userId })
					.then(created => {
						return this.userRepository.updateUser(userId, { $addToSet: { roles: Role.DOCTOR } })
							.then(() => created);
					});
			});
	}

	resolveUserId(payload) {
		return this.userRepository.getUserByUsername(payload.username)
			.then(existing => {
				if (existing) {
					return existing.id;
				}
				return Crypt.hash(payload.password || '123456')
					.then(hashedPassword => this.userRepository.createUser({
						username: payload.username,
						email: payload.email,
						password: hashedPassword,
						roles: []
					}))
					.then(user => user.id);
			});
	}

	deleteDoctor(id) {
		return this.doctorRepository.deleteDoctor(id)
			.then(doctor => this.validateDoctorExists(id, doctor));
	}

	updateDoctor(id, payload) {
		return this.doctorRepository.getDoctorById(id)
			.then(doctor => {
				this.validateDoctorExists(id, doctor);
				if (payload.userId && doctor.userId.toString() !== payload.userId.toString()) {
                throw new DoctorIncorrectUser(payload.userId);
           		}
			return this.doctorRepository.updateDoctor(id, payload);
			})
	}

	validateDoctorExists(id, doctor) {
		if (!doctor) {
			throw new DoctorNotFoundError(id);
		}

		return doctor;
	}

	getDoctorServices(doctorId) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => this.doctorRepository.getDoctorServices(doctorId));
	}

	addServiceToDoctor(doctorId, type, serviceId) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => {
            	if (type === 'specialty') {
                	return this.specialtyRepository.getSpecialtyById(serviceId);
            	}
            	return this.procedureRepository.getProcedureById(serviceId);
        	})
        	.then(service => {
            	if (!service) throw new ServiceNotFoundError(serviceId);
            	return this.doctorRepository.addServiceToDoctor(doctorId, serviceId, type);
        	});
	}

	updateDoctorServices(doctorId, payload) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => this.doctorRepository.updateDoctorServices(doctorId, payload));
	}

	removeServiceFromDoctor(doctorId, type, serviceId) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => this.doctorRepository.removeServiceFromDoctor(doctorId, serviceId, type));
	}

	getPatientHistoryByDoctor(doctorId, patientId) {
		return this.doctorRepository.getDoctorById(doctorId)
			.then(doctor => this.validateDoctorExists(doctorId, doctor))
			.then(() => this.appointmentRepository.getAppointments({ doctorId, patientId }));
	}

	getDoctorAvailabilitiesByService(doctorId, serviceId) {
    return this.doctorRepository.getDoctorById(doctorId)
        .then(doctor => this.validateDoctorExists(doctorId, doctor))
        .then(doctor => {
            if (serviceId) {
                const toId = item => (item?.id ?? item)?.toString();
                const hasService = doctor.specialties.some(s => toId(s) === serviceId) ||
                                   doctor.procedures.some(p => toId(p) === serviceId);
                if (!hasService) {
                    throw new DoctorNotFoundError(serviceId);
                }
            }
            return this.availabilityRepository.getAvailabilities({ doctorId });
        });
	}

	addLocationToDoctor(doctorId, locationId) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => this.doctorRepository.addLocationToDoctor(doctorId, locationId));
	}

	removeLocationFromDoctor(doctorId, locationId) {
    	return this.doctorRepository.getDoctorById(doctorId)
        	.then(doctor => this.validateDoctorExists(doctorId, doctor))
        	.then(() => this.doctorRepository.removeLocationFromDoctor(doctorId, locationId));
	}

	cancelAppointment(doctorId, appointmentId, payload) {
		return this.appointmentRepository.getAppointmentById(appointmentId)
			.then(appointment => {
				if (!appointment) throw new AppointmentNotFoundError(appointmentId);
				if (appointment.doctor.id.toString() !== doctorId.toString()) {
					throw new AppointmentNotFoundError(appointmentId);
				}
				return this.appointmentService.cancelAppointmentByDoctor(appointmentId, doctorId, payload);
			});
	}

	rescheduleAppointment(doctorId, appointmentId, payload) {
		return this.appointmentRepository.getAppointmentById(appointmentId)
			.then(appointment => {
				if (!appointment) throw new AppointmentNotFoundError(appointmentId);
				if (appointment.doctor.id.toString() !== doctorId.toString()) {
					throw new AppointmentNotFoundError(appointmentId);
				}
				return this.appointmentService.rescheduleAppointmentByDoctor(appointmentId, doctorId, payload);
			});
	}

	completeAppointment(doctorId, appointmentId) {
		return this.appointmentRepository.getAppointmentById(appointmentId)
			.then(appointment => {
				if (!appointment) throw new AppointmentNotFoundError(appointmentId);
				if (appointment.doctor.id.toString() !== doctorId.toString()) {
					throw new AppointmentNotFoundError(appointmentId);
				}
				return this.appointmentService.completeAppointment(appointmentId);
			});
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = DoctorService;