const mongoose = require('mongoose');
const { CoverageLevel } = require('../domain/CoverageLevel');

const coverageSchema = new mongoose.Schema({
    specialtyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialty'
    },
    procedureId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Procedure'
    },
    level: {
        type: String,
        required: true,
        enum: {
            values: Object.values(CoverageLevel).filter(v => typeof v === 'string'),
            message: '{VALUE} no es un nivel de cobertura válido'
        },
        default: CoverageLevel.NONE
    }
}, { 
    _id: false,
    toJSON: { virtuals: true }
});

coverageSchema.virtual('specialty', {
    ref: 'Specialty',
    localField: 'specialtyId',
    foreignField: '_id',
    justOne: true
});

coverageSchema.virtual('procedure', {
    ref: 'Procedure',
    localField: 'procedureId',
    foreignField: '_id',
    justOne: true
});

const planSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    specialties: [coverageSchema],
    procedures: [coverageSchema]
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

planSchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'specialties.specialty', select: '-_id -__v -createdAt -updatedAt' },
        { path: 'procedures.procedure', select: '-_id -__v -createdAt -updatedAt' },
    ]);
});

planSchema.post('save', function(query) {
    query.populate([
        { path: 'specialties.specialty', select: '-_id -__v -createdAt -updatedAt' },
        { path: 'procedures.procedure', select: '-_id -__v -createdAt -updatedAt' },
    ]);
});

const PlanModel = mongoose.models.Plan || mongoose.model('Plan', planSchema);

module.exports = PlanModel;