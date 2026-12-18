const mongoose = require('mongoose');
const { DayOfWeek } = require('../domain/DayOfWeek');

const availabilitySchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    dayOfWeek: {
        type: String,
        required: true,
        enum: {
            values: Object.values(DayOfWeek).filter(v => typeof v === 'string'),
            message: '{VALUE} no es un día válido'
        }
    },
    hourFrom: {
        type: String,
        required: true,
        trim: true
    },
    hourTo: {
        type: String,
        required: true,
        trim: true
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

availabilitySchema.pre('save', function() {
    if (this.hourFrom >= this.hourTo) {
        return new Error('La hora de inicio debe ser menor a la hora de fin');
    }
});

availabilitySchema.virtual('doctor', {
    ref: 'Doctor',
    localField: 'doctorId',
    foreignField: '_id',
    justOne: true
});

availabilitySchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'doctor', select: '-__v -createdAt -updatedAt' },
    ]);
});

availabilitySchema.post('save', function(query) {
    query.populate([
        { path: 'doctor', select: '-__v -createdAt -updatedAt' },
    ]);
});

const AvailabilityModel = mongoose.models.Availability || mongoose.model('Availability', availabilitySchema);

module.exports = AvailabilityModel;