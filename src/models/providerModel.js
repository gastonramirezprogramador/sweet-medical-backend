const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema({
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
    plans: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan'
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

providerSchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'plans', select: '-__v -createdAt -updatedAt' },
    ]);
});

providerSchema.post('save', function(query) {
    query.populate([
        { path: 'plans', select: '-__v -createdAt -updatedAt' },
    ]);
});

const ProviderModel = mongoose.models.Provider || mongoose.model('Provider', providerSchema);

module.exports = ProviderModel;