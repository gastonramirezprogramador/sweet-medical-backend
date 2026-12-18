const PatientModel = require("../models/patientModel");

class PatientRepository {
	getPatients() {
		return PatientModel.find()
			.then(patients => {
				return patients.map(patient => patient.toJSON());
			});
	}

	getPatientById(id) {
		return PatientModel.findById(id)
			.then(patient => {
				return patient ? patient.toJSON() : null;
			});
	}

	getPatientByUserId(userId) {
		return PatientModel.findOne({ userId })
			.then(patient => patient ? patient.toJSON() : null);
	}

	getPatientByDni(dni){
		return PatientModel.findOne({ dni: dni })
			.then(patient => {
				return patient ? patient.toJSON() : null;
			});
	}

	createPatient(payload) {
		const newPatient = new PatientModel(payload);
		return newPatient.save()
			.then(patient => PatientModel.findById(patient._id))
			.then(patient => patient ? patient.toJSON() : null);
	}

	updatePatient(id, payload) {
		return PatientModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(patient => {
				return patient ? patient.toJSON() : null;
			});
	}

	deletePatient(id) {
		return PatientModel.findByIdAndDelete(id)
			.then(patient => {
				return patient ? patient.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = PatientRepository;