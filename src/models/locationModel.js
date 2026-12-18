const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    name: { 
        type: String, 
        required: true,
        trim: true
    },
    address: { 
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

const LocationModel = mongoose.models.Location || mongoose.model('Location', locationSchema);

module.exports = LocationModel;