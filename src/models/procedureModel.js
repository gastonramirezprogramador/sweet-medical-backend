const mongoose = require('mongoose');

const procedureSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    code: { 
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
    durationMinutes: { 
        type: Number, 
        required: true
    },
    procedureFee: { 
        type: Number, 
        required: true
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

const ProcedureModel = mongoose.models.Procedure || mongoose.model('Procedure', procedureSchema);

module.exports = ProcedureModel;