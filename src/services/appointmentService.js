const AppointmentRepository = require('../repositories/appointmentRepository');
const DoctorRepository = require('../repositories/doctorRepository');
const PatientRepository = require('../repositories/patientRepository');
const AvailabilityRepository = require('../repositories/availabilityRepository');
const LocationRepository = require('../repositories/locationRepository');
const ProcedureRepository = require('../repositories/procedureRepository');
const PlanRepository = require('../repositories/planRepository');
const SpecialtyRepository = require('../repositories/specialtyRepository');
const NotificationService = require('./notificationService');
const { Appointment } = require('../domain/Appointment');
const { AppointmentStatus } = require('../domain/AppointmentStatus');
const { AppointmentSlotGenerator } = require('../domain/AppointmentSlotGenerator');
const { CoverageCalculator } = require('../domain/CoverageCalculator');
const {
	AppointmentAvailabilityError,
	AppointmentNotFoundError
} = require('../errors/appointmentErrors');
const { AvailabilitySlot } = require('../domain/AvailabilitySlot');
const { DateTimeRange } = require('../domain/shared/DateTimeRange');
const { DayOfWeek } = require('../domain/DayOfWeek');

class AppointmentService {
	constructor({
		appointmentRepository = AppointmentRepository.instance(),
		doctorRepository = DoctorRepository.instance(),
		patientRepository = PatientRepository.instance(),
		availabilityRepository = AvailabilityRepository.instance(),
		locationRepository = LocationRepository.instance(),
		procedureRepository = ProcedureRepository.instance(),
		planRepository = PlanRepository.instance(),
		specialtyRepository = SpecialtyRepository.instance(),
		notificationService = NotificationService.instance(),
		getNow = () => process.env.NODE_ENV === 'test' ? null : new Date()
	} = {}) {
		this.appointmentRepository = appointmentRepository;
		this.doctorRepository = doctorRepository;
		this.patientRepository = patientRepository;
		this.availabilityRepository = availabilityRepository;
		this.locationRepository = locationRepository;
		this.procedureRepository = procedureRepository;
		this.planRepository = planRepository;
		this.specialtyRepository = specialtyRepository;
		this.notificationService = notificationService;
		this.getNow = getNow;
	}

	getAppointments(filters) {
		return this.appointmentRepository.getAppointments(filters);
	}

	getAppointmentById(id) {
		return this.appointmentRepository.getAppointmentById(id)
			.then(appointment => this.ensureAppointmentExists(id, appointment));
	}

	// Pipeline: resuelve servicio y plan → filtra doctores → obtiene availabilities,
	// appointments y locations → genera slots → enriquece con doctor/cobertura → ordena y pagina.
	searchAppointments(query) {
		return Promise.all([
			this.resolveService(query),
			this.resolvePatientPlan(query.patientId)
		]).then(([service, plan]) => {
			return this.doctorRepository.getDoctors({
				doctorId: query.doctorId,
				specialtyId: service.specialtyId,
				procedureId: query.procedureId,
				locationId: query.locationId
			}).then(doctors => {
				const doctorIds = doctors.map(doctor => doctor.id.toString());

				if (!doctorIds.length) {
					return this.paginatedResponse([], query);
				}

				return this.procedureRepository.getProcedures()
					.then(procedures => Promise.all([
						this.availabilityRepository.getAvailabilities({ doctorIds }),
						this.appointmentRepository.getAppointments({
							doctorIds,
							from: query.from,
							to: query.to,
							excludeStatus: AppointmentStatus.CANCELLED,
							overlapsRange: true,
							maxDurationMinutes: this.maxDurationMinutes(procedures, service.durationMinutes)
						}),
						this.locationRepository.getLocations()
					]).then(([availabilities, appointments, locations]) => {
					const slots = AppointmentSlotGenerator.generate({
						doctors,
						availabilities,
						appointments,
						from: query.from,
						to: query.to,
						durationMinutes: service.durationMinutes,
						locationId: query.locationId,
						service: service.response,
						referenceNow: this.getNow()
					});

					const enriched = slots.map(slot => ({
						...slot,
						doctor: this.buildDoctorResponse(doctors.find(doctor => doctor.id.toString() === slot.doctorId)),
						location: this.buildLocationResponse(locations.find(location => location.id.toString() === slot.locationId)),
						coverage: CoverageCalculator.calculate({
							plan,
							serviceType: service.type,
							serviceId: service.id,
							specialtyId: service.specialtyId,
							baseCost: service.baseCost
						})
					}));

					return this.paginatedResponse(this.sortSlots(enriched, query.sort), query);
				}));
			});
		});
	}

	// Duración máxima entre todas las prácticas + servicio pedido. Se usa para
	// extender la ventana de overlap query y capturar turnos que invaden el rango.
	maxDurationMinutes(procedures, fallbackDurationMinutes) {
		return procedures.reduce((max, procedure) => {
			return Math.max(max, procedure.durationMinutes || 0);
		}, fallbackDurationMinutes || 0);
	}

	createAppointment(payload) {
		const servicePromise = payload.procedureId
			? this.procedureRepository.getProcedureById(payload.procedureId)
			: this.specialtyRepository.getSpecialtyById(payload.specialtyId);

		return Promise.all([
			this.appointmentRepository.getAppointments({ doctorId: payload.doctorId }),
			this.doctorRepository.getDoctorById(payload.doctorId),
			this.patientRepository.getPatientById(payload.patientId),
			this.availabilityRepository.getAvailabilityById(payload.availabilityId),
			this.locationRepository.getLocationById(payload.locationId),
			servicePromise
		]).then(([appointments, doctor, patient, availability, location, service]) => {
			if (!doctor) {
				throw new AppointmentAvailabilityError('No se encontro el medico del turno');
			}

			if (!patient) {
				throw new AppointmentAvailabilityError('No se encontro el paciente del turno');
			}

			if (!availability) {
				throw new AppointmentAvailabilityError('No se encontro la disponibilidad seleccionada');
			}

			if (!location) {
				throw new AppointmentAvailabilityError('No se encontro la sede del turno');
			}

			if (!service) {
				const serviceType = payload.procedureId ? 'práctica' : 'especialidad';
				throw new AppointmentAvailabilityError(`No se encontro la ${serviceType} del turno`);
			}

			if (availability.doctorId.toString() !== payload.doctorId.toString()) {
				throw new AppointmentAvailabilityError('La disponibilidad no pertenece al medico indicado');
			}

			if (!doctor.locations || !doctor.locations.map(l => l.id.toString()).includes(payload.locationId.toString())) {
				throw new AppointmentAvailabilityError('El medico no pertenece a la sede indicada');
			}

			if (payload.procedureId) {
				if (!doctor.procedures || !doctor.procedures.map(p => p.id.toString()).includes(payload.procedureId.toString())) {
					throw new AppointmentAvailabilityError('El medico no realiza la práctica indicada');
				}
			} else {
				if (!doctor.specialties || !doctor.specialties.map(s => s.id.toString()).includes(payload.specialtyId.toString())) {
					throw new AppointmentAvailabilityError('El medico no atiende la especialidad indicada');
				}
			}

			const durationMinutes = service.durationMinutes;
			const startDate = new Date(payload.startsAt);
			const dayName = DayOfWeek.fromInt(startDate.getDay());

			const slot = new AvailabilitySlot(availability);
			if (!slot.allows(dayName, startDate, durationMinutes)) {
				throw new AppointmentAvailabilityError();
			}

			const endDate = new Date(startDate.getTime() + (durationMinutes * 60000));
			const newAppointmentRange = new DateTimeRange(startDate, endDate);

			const hasOverlap = appointments.some(appointment => {
				if (appointment.status === AppointmentStatus.CANCELLED) {
					return false;
				}

				const apptDuration = appointment.service?.durationMinutes;
				if (!apptDuration) {
					return false;
				}

				const appointmentStartDate = new Date(appointment.startsAt);
				const appointmentEndDate = new Date(appointmentStartDate.getTime() + (apptDuration * 60000));

				return newAppointmentRange.overlaps(new DateTimeRange(appointmentStartDate, appointmentEndDate));
			});

			if (hasOverlap) {
				throw new AppointmentAvailabilityError('Ya existe un turno reservado para esa disponibilidad y horario');
			}

			const snapshot = {
				doctor: { id: doctor.id, name: doctor.name, tuition: doctor.tuition },
				patient: { id: patient.id, name: patient.name, dni: patient.dni },
				availabilityId: payload.availabilityId,
				location: { id: location.id, name: location.name, address: location.address },
				service: {
					id: service.id,
					name: service.name,
					code: service.code ?? '',
					durationMinutes: service.durationMinutes,
					serviceFee: service.procedureFee ?? service.consultationFee
				},
				costs: payload.costs,
				startsAt: payload.startsAt
			};

			return this.appointmentRepository.createAppointment(snapshot)
				.then(appointment => {
					this.notificationService.notifyAppointmentCreated({
						doctorId: doctor.id,
						patientId: patient.id,
						patientName: patient.name,
						serviceName: service.name
					});
					return appointment;
				});
		});
	}

	cancelAppointment(id, payload = {}) {
		return this.appointmentRepository.getAppointmentById(id)
			.then(appointment => {
				const currentAppointment = this.ensureAppointmentExists(id, appointment);
				const reason = payload.reason;
				const cancelledAppointment = new Appointment(currentAppointment).cancel(reason, payload?.cancelledAt).toPrimitives();
				return this.appointmentRepository.updateAppointment(id, cancelledAppointment, reason)
					.then(cancelled => {
						this.notificationService.notifyAppointmentCancelled({
							recipientId: cancelled.doctor.id,
							senderId: cancelled.patient.id,
							cancelledBy: 'patient'
						});
						return cancelled;
					});
			});
	}

	confirmAppointment(id) {
		return this.appointmentRepository.getAppointmentById(id)
			.then(appointment => {
				const currentAppointment = this.ensureAppointmentExists(id, appointment);
				const confirmedAppointment = new Appointment(currentAppointment).confirm().toPrimitives();
				return this.appointmentRepository.updateAppointment(id, confirmedAppointment, 'Confirmacion de turno')
					.then(confirmed => {
						this.notificationService.notifyAppointmentConfirmed({
							patientId: confirmed.patient.id,
							doctorId: confirmed.doctor.id
						});

						return confirmed;
					});
			});
	}

	completeAppointment(id) {
		return this.appointmentRepository.getAppointmentById(id)
			.then(appointment => {
				const currentAppointment = this.ensureAppointmentExists(id, appointment);
				const completedAppointment = new Appointment(currentAppointment).complete().toPrimitives();
				return this.appointmentRepository.updateAppointment(id, completedAppointment, 'Realizacion de turno');
			});
	}

	rescheduleAppointment(id, newDate, status) {
		const newStartsAt = new Date(newDate).toISOString();
		return this.appointmentRepository.getAppointmentById(id)
			.then(appointment => {
				const currentAppointment = this.ensureAppointmentExists(id, appointment);

				const cancelledAppointment = new Appointment(currentAppointment).reschedule(newDate).toPrimitives();

				return this.appointmentRepository.updateAppointment(id, cancelledAppointment, 'Reagendado')
					.then(updatedCancelled => {
						const newAppointmentPayload = {
							doctor: currentAppointment.doctor,
							patient: currentAppointment.patient,
							availabilityId: currentAppointment.availabilityId,
							location: currentAppointment.location,
							service: currentAppointment.service,
							startsAt: newStartsAt,
							costs: currentAppointment.costs,
							status: status
						};
						return this.appointmentRepository.createAppointment(newAppointmentPayload)
							.then(newAppointment => {
								this.notificationService.notifyAppointmentCancelled({
									recipientId: currentAppointment.doctor.id,
									senderId: currentAppointment.patient.id,
									cancelledBy: 'patient'
								});

								return {
									original: updatedCancelled,
									newAppointment
								};
							});
					});
			});
	}

	ensureAppointmentExists(id, appointment) {
		if (!appointment) {
			throw new AppointmentNotFoundError(id);
		}

		return appointment;
	}

	// Resuelve la entidad de servicio: ambos IDs → duración max, práctica sola,
	// o especialidad sola. Retorna type, id, specialtyId, durationMinutes y baseCost.
	resolveService(query) {
		if (query.procedureId && query.specialtyId) {
			return Promise.all([
				this.specialtyRepository.getSpecialtyById(query.specialtyId),
				this.procedureRepository.getProcedureById(query.procedureId)
			]).then(([specialty, procedure]) => {
				if (!specialty) {
					throw new AppointmentAvailabilityError('No se encontro la especialidad indicada');
				}

				if (!procedure) {
					throw new AppointmentAvailabilityError('No se encontro la práctica indicada');
				}

				const durationMinutes = Math.max(specialty.durationMinutes, procedure.durationMinutes);

				return {
					type: 'procedure',
					id: procedure.id.toString(),
					specialtyId: specialty.id.toString(),
					durationMinutes,
					baseCost: procedure.procedureFee,
					response: {
						type: 'procedure',
						id: procedure.id.toString(),
						name: procedure.name,
						durationMinutes,
						baseCost: procedure.procedureFee
					}
				};
			});
		}

		if (query.procedureId) {
			return this.procedureRepository.getProcedureById(query.procedureId)
				.then(procedure => {
					if (!procedure) {
						throw new AppointmentAvailabilityError('No se encontro la práctica indicada');
					}

					return {
						type: 'procedure',
						id: procedure.id.toString(),
						specialtyId: query.specialtyId,
						durationMinutes: procedure.durationMinutes,
						baseCost: procedure.procedureFee,
						response: {
							type: 'procedure',
							id: procedure.id.toString(),
							name: procedure.name,
							durationMinutes: procedure.durationMinutes,
							baseCost: procedure.procedureFee
						}
					};
				});
		}

		return this.specialtyRepository.getSpecialtyById(query.specialtyId)
			.then(specialty => {
				if (!specialty) {
					throw new AppointmentAvailabilityError('No se encontro la especialidad indicada');
				}

				return {
					type: 'specialty',
					id: specialty.id.toString(),
					specialtyId: specialty.id.toString(),
					durationMinutes: specialty.durationMinutes,
					baseCost: specialty.consultationFee,
					response: {
						type: 'specialty',
						id: specialty.id.toString(),
						name: specialty.name,
						durationMinutes: specialty.durationMinutes,
						baseCost: specialty.consultationFee
					}
				};
			});
	}

	// Resuelve el plan del paciente. Sin patientId o sin plan → null → NO_CUBIERTA.
	resolvePatientPlan(patientId) {
		if (!patientId) {
			return Promise.resolve(null);
		}

		return this.patientRepository.getPatientById(patientId)
			.then(patient => {
				if (!patient?.planId) {
					return null;
				}

				return this.planRepository.getPlanById(patient.planId);
			});
	}

	// Ordena y pagina en memoria porque los slots son virtuales (no existen en BD).
	sortSlots(slots, sort) {
		const sorted = [...slots];
		const sorters = {
			date_asc: (left, right) => new Date(left.startsAt) - new Date(right.startsAt),
			date_desc: (left, right) => new Date(right.startsAt) - new Date(left.startsAt),
			cost_asc: (left, right) => left.coverage.patientCost - right.coverage.patientCost,
			cost_desc: (left, right) => right.coverage.patientCost - left.coverage.patientCost
		};

		return sorted.sort(sorters[sort] || sorters.date_asc);
	}

	paginatedResponse(slots, query) {
		const page = query.page || 1;
		const limit = query.limit || 10;
		const start = (page - 1) * limit;

		return {
			data: slots.slice(start, start + limit),
			pagination: {
				page,
				limit,
				total: slots.length
			}
		};
	}

	// Extrae solo los campos públicos del doctor para la respuesta de búsqueda.
	buildDoctorResponse(doctor) {
		if (!doctor) {
			return null;
		}

		return {
			id: doctor.id.toString(),
			name: doctor.name,
			tuition: doctor.tuition
		};
	}

	buildLocationResponse(location) {
		if (!location) {
			return null;
		}

		return {
			id: location.id.toString(),
			name: location.name,
			address: location.address
		};
	}

	rescheduleAppointmentByDoctor(id, doctorId, payload) {
		return this.doctorRepository.getDoctorById(doctorId)
			.then(doctor => {
				if (!doctor) throw new AppointmentNotFoundError(id);

				return this.appointmentRepository.getAppointmentById(id)
					.then(appointment => {
						const current = this.ensureAppointmentExists(id, appointment);
						if (current.doctor.id.toString() !== doctor.id.toString()) {
							throw new AppointmentNotFoundError(id);
						}
						return this.rescheduleAppointment(id, payload.newDate, AppointmentStatus.PENDING_CONFIRMATION)
							.then(result => {
								this.notificationService.notifyAppointmentCancelled({
									recipientId: current.patient.id,
									senderId: current.doctor.id,
									cancelledBy: 'doctor'
								});

								return result;
							});
					});
			});
	}

	cancelAppointmentByDoctor(id, doctorId, payload = {}) {
		return this.doctorRepository.getDoctorById(doctorId)
			.then(doctor => {
				if (!doctor) throw new AppointmentNotFoundError(id);
				return this.appointmentRepository.getAppointmentById(id)
					.then(appointment => {
						const current = this.ensureAppointmentExists(id, appointment);
						if (current.doctor.id.toString() !== doctor.id.toString()) {
							throw new AppointmentNotFoundError(id);
						}
						const cancelled = new Appointment(current)
							.cancelByDoctor(payload.reason)
							.toPrimitives();
						return this.appointmentRepository.updateAppointment(id, cancelled, payload.reason)
							.then(updated => {
								this.notificationService.notifyAppointmentCancelled({
									recipientId: updated.patient.id,
									senderId: updated.doctor.id,
									cancelledBy: 'doctor'
								});

								return updated;
							});
					});
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = AppointmentService;
