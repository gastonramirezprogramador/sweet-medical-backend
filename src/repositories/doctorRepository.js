const DoctorModel = require('../models/doctorModel');

class DoctorRepository {
	// Filtros combinables con AND: MongoDB resuelve intersección de arrays
	// implícitamente cuando el valor es scalar (specialties: 'x' busca docs con 'x').
	getDoctors(filters = {}) {
		const query = {};

		if (filters.doctorId) {
			query._id = filters.doctorId;
		}

		if (filters.specialtyId) {
			query.specialties = filters.specialtyId;
		}

		if (filters.procedureId) {
			query.procedures = filters.procedureId;
		}

		if (filters.locationId) {
			query.locations = filters.locationId;
		}

		return DoctorModel.find(query)
			.then(doctors => {
				return doctors.map(doctor => doctor.toJSON());
			});
	}

	getDoctorById(id){
		return DoctorModel.findById(id)
			.then(doctor => {
				return doctor ? doctor.toJSON() : null;
			});
	}

	getDoctorByUserId(userId) {
		return DoctorModel.findOne({ userId })
			.then(doctor => doctor ? doctor.toJSON() : null);
	}

	getDoctorByTuition(tuition){
		return DoctorModel.findOne({ tuition: tuition })
			.then(doctor => {
				return doctor ? doctor.toJSON() : null;
			});
	}

	createDoctor(payload) {
		const newDoctor = new DoctorModel(payload);
		return newDoctor.save()
			.then(doctor => {
				return doctor ? doctor.toJSON() : null;
			});
	}

	updateDoctor(id, payload) {
		return DoctorModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(doctor => {
				return doctor ? doctor.toJSON() : null;
			});
	}

	deleteDoctor(id) {
		return DoctorModel.findByIdAndDelete(id)
			.then(doctor => {
				return doctor ? doctor.toJSON() : null;
			});
	}

	getDoctorServices(doctorId) {
    return DoctorModel.findById(doctorId)
        .then(doctor => doctor ? doctor.toJSON() : null);
}

	addServiceToDoctor(doctorId, serviceId, type) {
    	const field = type === 'specialty' ? 'specialties' : 'procedures';
    	return DoctorModel.findByIdAndUpdate(
        	doctorId,
        {	 $addToSet: { [field]: serviceId } },
        	{ new: true }
    	)
		.then(doctor => doctor ? doctor.toJSON() : null);
	}

	updateDoctorServices(doctorId, payload) {
    	return DoctorModel.findByIdAndUpdate(
        	doctorId,
        	{ specialties: payload.specialties, procedures: payload.procedures },
        	{ new: true }
    	)
		.then(doctor => doctor ? doctor.toJSON() : null);
	}

	removeServiceFromDoctor(doctorId, serviceId, type) {
    	const field = type === 'specialty' ? 'specialties' : 'procedures';
    	return DoctorModel.findByIdAndUpdate(
        	doctorId,
        	{ $pull: { [field]: serviceId } },
        	{ new: true }
    	)
		.then(doctor => doctor ? doctor.toJSON() : null);
	}

	addLocationToDoctor(doctorId, locationId) {
    	return DoctorModel.findByIdAndUpdate(
        	doctorId,
        	{ $addToSet: { locations: locationId } },
        	{ new: true }
    	)
		.then(doctor => doctor ? doctor.toJSON() : null);
	}

	removeLocationFromDoctor(doctorId, locationId) {
    	return DoctorModel.findByIdAndUpdate(
        	doctorId,
        	{ $pull: { locations: locationId } },
        	{ new: true }
    	)
		.then(doctor => doctor ? doctor.toJSON() : null);
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = DoctorRepository;
