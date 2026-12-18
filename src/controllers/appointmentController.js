const AppointmentService = require('../services/appointmentService');
const { appointmentSchema, cancelAppointmentSchema, cancelByDoctorSchema, searchAppointmentSchema, rescheduleAppointmentSchema, rescheduleByDoctorSchema } = require('../validators/appointment');

class AppointmentController {
	constructor({
		appointmentService = AppointmentService.instance()
	} = {}) {
		this.appointmentService = appointmentService;
	}

	getAppointments(req, res) {
		return this.appointmentService
			.getAppointments(req.query)
			.then(appointments => res.status(200).json(appointments))
	}

	getAppointmentById(req, res) {
		return this.appointmentService
			.getAppointmentById(req.params.id)
			.then(appointment => res.status(200).json(appointment))
	}

	// parseAsync sobre req.query (no req.body). ZodError → 400 automático por
	// el errorMiddleware gracias al catch implícito de promesas en Express 5.
	searchAppointments(req, res) {
		return searchAppointmentSchema.parseAsync(req.query)
			.then(query => this.appointmentService.searchAppointments(query))
			.then(result => res.status(200).json(result))
	}

	createAppointment(req, res) {
		return appointmentSchema.parseAsync(req.body)
			.then(payload => this.appointmentService.createAppointment(payload))
			.then(appointment => res.status(201).json({
				message: "Turno dado de alta",
				data: appointment
			}))
	}

	cancelAppointment(req, res) {
		const { id } = req.params;

		return cancelAppointmentSchema.parseAsync(req.body || {})
			.then(payload => this.appointmentService.cancelAppointment(id, payload))
			.then(appointment => res.status(200).json({
				message: "Turno dado de baja",
				data: appointment
			}))
	}

	confirmAppointment(req, res) {
		return this.appointmentService
			.confirmAppointment(req.params.id)
			.then(appointment => res.status(200).json(appointment))
	}

	completeAppointment(req, res) {
		return this.appointmentService
			.completeAppointment(req.params.id)
			.then(appointment => res.status(200).json(appointment))
	}

	rescheduleAppointment(req, res) {
		return rescheduleAppointmentSchema.parseAsync(req.body || {})
			.then(payload => this.appointmentService.rescheduleAppointment(
				req.params.id,
				payload.newDate
			))
			.then(result => res.status(200).json(result))
	}

	rescheduleAppointmentByDoctor(req, res) {
		return rescheduleByDoctorSchema.parseAsync(req.body)
			.then(payload => this.appointmentService.rescheduleAppointmentByDoctor(
				req.params.id,
				payload.doctorId,
				payload
			))
			.then(result => res.status(200).json(result))
	}

	cancelAppointmentByDoctor(req, res) {
		const { id } = req.params;
		return cancelByDoctorSchema.parseAsync(req.body)
			.then(payload => this.appointmentService.cancelAppointmentByDoctor(id, payload.doctorId, payload))
			.then(appointment => res.status(200).json({
				message: 'Turno cancelado por el médico',
				data: appointment
			}))
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = AppointmentController;
