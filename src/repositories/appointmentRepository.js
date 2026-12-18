const AppointmentModel = require('../models/appointmentModel');

class AppointmentRepository {
	getAppointments(filters = {}) {
		const query = {};

		if (filters.doctorId) {
			query['doctor.id'] = filters.doctorId;
		}

		if (filters.patientId) {
			query['patient.id'] = filters.patientId;
		}

		if (filters.status) {
			query.status = filters.status;
		}

		if (filters.doctorIds?.length) {
			query['doctor.id'] = { $in: filters.doctorIds };
		}

		if (filters.from || filters.to) {
			query.startsAt = {};

			// overlapsRange: extiende la ventana hacia atrás en maxDurationMinutes
			// para capturar turnos que empezaron antes de from pero invaden el rango.
			// Sin overlapsRange: $gte/$lte simple para listados sin solapamiento.
			if (filters.overlapsRange) {
				if (filters.to) {
					query.startsAt.$lt = new Date(filters.to);
				}

				if (filters.from && filters.maxDurationMinutes) {
					query.startsAt.$gt = new Date(new Date(filters.from).getTime() - (filters.maxDurationMinutes * 60000));
				}
			} else {
				if (filters.from) {
					query.startsAt.$gte = new Date(filters.from);
				}
				if (filters.to) {
					query.startsAt.$lte = new Date(filters.to);
				}
			}
		}

		if (filters.excludeStatus) {
			query.status = { $ne: filters.excludeStatus };
		}

		return AppointmentModel
			.find(query)
        	.sort({ startsAt: -1 })
			.then(appointments => {
				return appointments.map(appointment => appointment.toJSON());
			});
	}

	getAppointmentById(id) {
		return AppointmentModel.findById(id)
			.then(appointment => {
				return appointment ? appointment.toJSON() : null;
			});
	}

	createAppointment(payload) {
		const newAppointment = new AppointmentModel(payload);
		return newAppointment.save()
			.then(appointment => {
				return appointment ? appointment.toJSON() : null;
			});
	}

	updateAppointment(id, payload, reason) {
		const updateQuery = {
			$set: { ...payload },
			$push: {
				statusHistory: {
					dateTimeEntry: new Date(),
					status: payload.status,
					reason: reason
				}
			}
		};

		if (!payload.status) {
			delete updateQuery.$push;
		}

		return AppointmentModel.findByIdAndUpdate(id, updateQuery, { returnDocument: 'after', runValidators: true })
			.then(appointment => {
				return appointment ? appointment.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = AppointmentRepository;
