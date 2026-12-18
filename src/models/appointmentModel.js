const mongoose = require('mongoose');
const { AppointmentStatus } = require('../domain/AppointmentStatus');

const statusHistorySchema = new mongoose.Schema({
    dateTimeEntry: {
        type: Date,
        default: Date.now,
        required: true
    },
    status: {
        type: String,
        enum: Object.values(AppointmentStatus),
        required: true
    },
    reason: {
        type: String,
        trim: true,
        default: 'Cambio de estado'
    }
}, { _id: false });

const doctorSnapshotSchema = new mongoose.Schema({
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    tuition: { type: String, required: true }
}, { _id: false });

const patientSnapshotSchema = new mongoose.Schema({
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    dni: { type: String, required: true }
}, { _id: false });

const locationSnapshotSchema = new mongoose.Schema({
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    address: { type: String, required: true }
}, { _id: false });

const serviceSnapshotSchema = new mongoose.Schema({
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    serviceFee: { type: Number, required: true }
}, { _id: false });

const appointmentSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    doctor: {
        type: doctorSnapshotSchema,
        required: true
    },
    patient: {
        type: patientSnapshotSchema,
        required: true
    },
    availabilityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Availability',
        required: true
    },
    location: {
        type: locationSnapshotSchema,
        required: true
    },
    service: {
        type: serviceSnapshotSchema,
        required: true
    },
    startsAt: {
        type: Date,
        required: true
    },
    costs: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: Object.values(AppointmentStatus),
        default: AppointmentStatus.SCHEDULED
    },
    statusHistory: [statusHistorySchema],
    cancelledAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true,
    versionKey: false,
    toJSON: {
        virtuals: true,
        versionKey: false,
        transform: (doc, ret) => {
            ret.id = ret._id;
            delete ret._id;
            return ret;
        }
    },
    toObject: { virtuals: true }
});

appointmentSchema.index({ 'doctor.id': 1, startsAt: 1 });
appointmentSchema.index({ 'patient.id': 1, startsAt: 1 });

const AppointmentModel = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);

module.exports = AppointmentModel;
