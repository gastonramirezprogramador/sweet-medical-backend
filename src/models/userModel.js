const mongoose = require('mongoose');
const { Role } = require('../domain/Role');

const userSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    username: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    roles: {
        type: [String],
        enum: Object.values(Role),
        required: true
    },
    email: {
        type: String,
        trim: true,
        sparse: true,
        required: true,
        unique: true
    },
    resetPasswordToken: {
        type: String
    },
    resetPasswordExpires: {
        type: Date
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

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = UserModel;