const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    tuition: {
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
    specialties: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialty',
        required: true
    }],
    procedures: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Procedure'
    }],
    locations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Location'
    }]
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

doctorSchema.virtual('user', {
    ref: 'User',
    localField: 'userId',
    foreignField: '_id',
    justOne: true
});

doctorSchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'user', select: '-password -__v -createdAt -updatedAt' },
        { path: 'specialties', select: '-__v -createdAt -updatedAt' },
        { path: 'procedures', select: '-__v -createdAt -updatedAt' },
        { path: 'locations', select: '-__v -createdAt -updatedAt' }
    ]);
});

doctorSchema.post('save', function(query) {
    query.populate([
        { path: 'user', select: '-password -__v -createdAt -updatedAt' },
        { path: 'specialties', select: '-__v -createdAt -updatedAt' },
        { path: 'procedures', select: '-__v -createdAt -updatedAt' },
        { path: 'locations', select: '-__v -createdAt -updatedAt' }
    ]);
});

const DoctorModel = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);

module.exports = DoctorModel;