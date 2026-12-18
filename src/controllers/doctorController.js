const DoctorService = require('../services/doctorService');
const AppointmentService = require('../services/appointmentService');
const { doctorSchema, doctorUpdateSchema, addSpecialtySchema, addProcedureSchema, addLocationSchema, doctorCancelReasonSchema, doctorRescheduleSchema } = require('../validators/doctor');

class DoctorController {
	constructor({
		doctorService = DoctorService.instance(),
		appointmentService = AppointmentService.instance()
	} = {}) {
		this.doctorService = doctorService;
		this.appointmentService = appointmentService;
	}

	getDoctors(req, res) {
		return this.doctorService
			.getDoctors()
			.then(doctors => res.status(200).json(doctors))
	}

	getDoctorById(req, res) {
		return this.doctorService
			.getDoctorById(req.params.id)
			.then(doctor => res.status(200).json(doctor))
	}

	createDoctor(req, res) {
		return doctorSchema.parseAsync(req.body)
			.then(payload => this.doctorService.createDoctor(payload))
			.then(doctor => res.status(201).json(doctor))
	}

	deleteDoctor(req, res) {
		return this.doctorService
			.deleteDoctor(req.params.id)
			.then(doctor => res.status(200).json(doctor))
	}

	updateDoctor(req, res) {
		return doctorUpdateSchema.parseAsync(req.body)
			.then(payload => this.doctorService.updateDoctor(req.params.id, payload))
			.then(doctor => res.status(200).json(doctor))
	}

	getDoctorServices(req, res) {
    return this.doctorService
        .getDoctorServices(req.params.id)
        .then(doctor => res.status(200).json(doctor))
}

	addSpecialty(req, res) {
    	return addSpecialtySchema.parseAsync(req.body)
        	.then(({ specialtyId }) => this.doctorService.addServiceToDoctor(req.params.id, 'specialty', specialtyId))
        	.then(doctor => res.status(200).json(doctor))
	}

	removeSpecialty(req, res) {
    	const { id, specialtyId } = req.params;
    	return this.doctorService
        	.removeServiceFromDoctor(id, 'specialty', specialtyId)
        	.then(doctor => res.status(200).json(doctor))
	}

	addProcedure(req, res) {
    	return addProcedureSchema.parseAsync(req.body)
        	.then(({ procedureId }) => this.doctorService.addServiceToDoctor(req.params.id, 'procedure', procedureId))
        	.then(doctor => res.status(200).json(doctor))
	}

	removeProcedure(req, res) {
    	const { id, procedureId } = req.params;
    	return this.doctorService
        	.removeServiceFromDoctor(id, 'procedure', procedureId)
        	.then(doctor => res.status(200).json(doctor))
	}

	getPatientHistory(req, res) {
    const { id: doctorId, patientId } = req.params;
    return this.doctorService
        .getPatientHistoryByDoctor(doctorId, patientId)
        .then(history => res.status(200).json(history))
	}

	getAvailabilitiesByService(req, res) {
    	const { id: doctorId } = req.params;
    	const { service: serviceId } = req.query;
    	return this.doctorService
        	.getDoctorAvailabilitiesByService(doctorId, serviceId)
        	.then(availabilities => res.status(200).json(availabilities))
	}

	addLocation(req, res) {
    	return addLocationSchema.parseAsync(req.body)
        	.then(({ locationId }) => this.doctorService.addLocationToDoctor(req.params.id, locationId))
        	.then(doctor => res.status(200).json(doctor))
	}

	removeLocation(req, res) {
    	const { id, locationId } = req.params;
    	return this.doctorService
        	.removeLocationFromDoctor(id, locationId)
        	.then(doctor => res.status(200).json(doctor))
	}

	cancelAppointment(req, res) {
		const { id, appointmentId } = req.params;

        return doctorCancelReasonSchema.parseAsync(req.body)
			.then(payload => {
				return this.doctorService.cancelAppointment(id, appointmentId, payload)})
            .then(updatedAppointment => res.status(200).json({
                message: "Turno cancelado con exito",
                data: updatedAppointment
            }));
	}

	rescheduleAppointment(req, res){
		const { id, appointmentId } = req.params;

		return doctorRescheduleSchema.parseAsync(req.body)
			.then(payload => this.doctorService.rescheduleAppointment(id, appointmentId, payload))
            .then(updatedAppointment => res.status(200).json({
                message: "Solicitud de cambio de fecha procesada",
                data: updatedAppointment
            }));
	}

	completeAppointment(req, res) {
    	const { id, appointmentId } = req.params;

		return this.doctorService.completeAppointment(id, appointmentId)
			.then(appointment => res.status(200).json({
                message: "Turno completado con exito",
                data: appointment
            }));
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = DoctorController;