const PatientService = require('../services/patientService');
const { patientSchema, patientCancelReasonSchema, patientRescheduleSchema, patientConfirmSchema,
	 patientReserveSchema } = require('../validators/patient');
class PatientController {
	constructor({
		patientService = PatientService.instance()
	} = {}) {
		this.patientService = patientService;
	}

	getPatients(req, res) {
		return this.patientService
			.getPatients()
			.then(patients => res.status(200).json(patients))
	}

	getPatientById(req,res){
		return this.patientService
			.getPatientById(req.params.id)
			.then(patient => res.status(200).json(patient))
	}

	createPatient(req, res) {
		return patientSchema.parseAsync(req.body)
			.then(payload => this.patientService.createPatient(payload))
			.then(patient => res.status(201).json({
				message: "Paciente creado con éxito",
				data: patient
			}));
	}

	getAppointmentHistory(req, res){
		const { id } = req.params;

        return this.patientService
            .getAppointmentHistory(id)
            .then(history => res.status(200).json(history));
	}

	reserveAppointment(req, res){
		const { id } = req.params;

		return patientReserveSchema.parseAsync(req.body)
			.then(payload => this.patientService.reserveAppointment(id, payload))
			.then(appointment => res.status(201).json({
				message: "Turno reservado con éxito",
				data: appointment
			}));
	}

	cancelAppointment(req, res) {
		const { id, appointmentId } = req.params;

        return patientCancelReasonSchema.parseAsync(req.body)
			.then(payload => {
				return this.patientService.cancelAppointment(id, appointmentId, payload.reason)})
            .then(updatedAppointment => res.status(200).json({
                message: "Turno cancelado con exito",
                data: updatedAppointment
            }));
	}

	rescheduleAppointment(req, res){
		const { id, appointmentId } = req.params;

		return patientRescheduleSchema.parseAsync(req.body)
			.then(payload => this.patientService.rescheduleAppointment(id, appointmentId, payload))
            .then(updatedAppointment => res.status(200).json({
                message: "Solicitud de cambio de fecha procesada",
                data: updatedAppointment
            }));
	}

	confirmReschedule(req, res) {
		const { id, appointmentId } = req.params;

		return patientConfirmSchema.parseAsync(req.body)
			.then(payload => this.patientService.confirmReschedule(id, appointmentId, payload))
			.then(updateAppointment => res.status(200).json({
				message: req.body.accept  ? "Turno confirmado con éxito" : "Propuesta rechazada y turno cancelado",
				data: updateAppointment
			}));
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = PatientController;
