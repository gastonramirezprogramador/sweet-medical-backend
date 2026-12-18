const PatientRepository = require('../repositories/patientRepository');
const AppointmentRepository = require('../repositories/appointmentRepository');
const AppointmentService = require('./appointmentService');
const UserRepository = require('../repositories/userRepository');
const Crypt = require('../domain/shared/Crypt');
const { Patient } = require('../domain/Patient');
const { Role } = require('../domain/Role');
const { AppointmentNotFoundError } = require('../errors/appointmentErrors');
const { PatientNotFoundError, PatientAlreadyExistsError, PatientMissingFieldsError } = require('../errors/patientErrors');
const { AppointmentStatus } = require('../domain/AppointmentStatus');
class PatientService {
	constructor({
		patientRepository = PatientRepository.instance(),
		appointmentRepository = AppointmentRepository.instance(),
		appointmentService = AppointmentService.instance(),
		userRepository = UserRepository.instance()
	} = {}) {
		this.patientRepository = patientRepository;
		this.appointmentRepository = appointmentRepository;
		this.appointmentService = appointmentService;
		this.userRepository = userRepository;
	}

	getPatients() {
		return this.patientRepository.getPatients();
	}

	getPatientById(id){
		return this.patientRepository.getPatientById(id)
			.then(patient => this.ensurePatientExists(id, patient));
	}

	getPatientByUserId(userId) {
		return this.patientRepository.getPatientByUserId(userId);
	}

	getPatientByDni(dni){
		return this.patientRepository.getPatientByDni(dni)
	}

	createPatient(payload){
		if (!payload.name || !payload.providerId || !payload.planId || !payload.dni || !payload.username) {
			return Promise.reject(new PatientMissingFieldsError(payload));
		}

		return this.patientRepository.getPatientByDni(payload.dni)
            .then(patient => {
                if (patient) {
                    throw new PatientAlreadyExistsError(payload.dni);
                }
                return this.resolveUserId(payload);
            })
            .then(userId => {
				const newPatient = new Patient({ ...payload, userId });
                return this.patientRepository.createPatient(newPatient.toPrimitives())
					.then(created => {
						return this.userRepository.updateUser(userId, { $addToSet: { roles: Role.PATIENT } })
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
	
	getAppointmentHistory(id) {
        return this.getPatientById(id)
            .then(() => this.appointmentRepository.getAppointments({ patientId : id }));
    }

	reserveAppointment(id, payload){
		const appointment = {
        	...payload,       
        	patientId: id 
    	};

		return this.getPatientById(id)
			.then(() => this.appointmentService.createAppointment(appointment));
	}

	cancelAppointment(patientId, appointmentId, reason) {
		return this.appointmentRepository.getAppointmentById(appointmentId)
			.then(appointment => {
				if (!appointment) {
					throw new AppointmentNotFoundError(appointmentId);
				}

				if (appointment.patient.id.toString() !== patientId.toString()) {
                	throw new AppointmentNotFoundError(appointmentId);
            	}

        		return this.appointmentService.cancelAppointment(appointmentId, {reason});
			});
    }

	rescheduleAppointment(patientId, appointmentId, payload) {
    return this.appointmentRepository.getAppointmentById(appointmentId)
        .then(appointment => {
            if (!appointment) {
                throw new AppointmentNotFoundError(appointmentId);
            }

            if (appointment.patient.id.toString() !== patientId.toString()) {
                throw new AppointmentNotFoundError(appointmentId);
            }

            return this.appointmentService.rescheduleAppointment(appointmentId, payload.newDate, AppointmentStatus.AVAILABLE);
        });
	}

	//confirmar un turno reprogramado por el médico
	confirmReschedule(patientId, appointmentId, payload) {
		const { accept } = payload;

    	return this.appointmentRepository.getAppointmentById(appointmentId)
			.then(appointment => {
				const current = this.appointmentService.ensureAppointmentExists(appointmentId, appointment);

				if (current.patient.id.toString() !== patientId.toString()) {
					throw new AppointmentNotFoundError(appointmentId);
				}

				if (accept) {
					return this.appointmentService.confirmAppointment(appointmentId);
				} else {
					return this.appointmentService.cancelAppointment(appointmentId, { 
						reason: 'Rechazado por el paciente tras reprogramación del médico' 
					});
				}
       		});
	}

	ensurePatientExists(id, patient){
		if (!patient) {
			throw new PatientNotFoundError(id);
		}

		return patient;
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = PatientService;