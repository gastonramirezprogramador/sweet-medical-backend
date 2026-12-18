const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true
    },
    dni: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true
    },
    name: { 
        type: String, 
        required: true,
        trim: true
    },
    providerId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Provider'
    },
    planId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Plan'
    },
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


patientSchema.virtual('user', {
    ref: 'User',
    localField: 'userId',
    foreignField: '_id',
    justOne: true
});

patientSchema.virtual('provider', {
    ref: 'Provider',
    localField: 'providerId',
    foreignField: '_id',
    justOne: true
});

patientSchema.virtual('plan', {
    ref: 'Plan',
    localField: 'planId',
    foreignField: '_id',
    justOne: true
});

patientSchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'user', select: '-__v -createdAt -updatedAt' },
        { path: 'provider', select: '-__v -createdAt -updatedAt' },
        { path: 'plan', select: '-__v -createdAt -updatedAt' },
    ]);
});

patientSchema.post('save', function(query) {
    query.populate([
        { path: 'user', select: '-__v -createdAt -updatedAt' },
        { path: 'provider', select: '-__v -createdAt -updatedAt' },
        { path: 'plan', select: '-__v -createdAt -updatedAt' },
    ]);
});

const PatientModel = mongoose.models.Patient || mongoose.model('Patient', patientSchema);

module.exports = PatientModel;