const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    id: {
        type: mongoose.Schema.Types.ObjectId,
        alias: '_id'
    },
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: {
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

notificationSchema.pre('save', function() {
    if (this.isModified('isRead') && this.isRead && !this.readAt) {
        this.readAt = new Date();
    }
});

notificationSchema.virtual('recipient', {
    ref: 'User',
    localField: 'recipientId',
    foreignField: '_id',
    justOne: true
});

notificationSchema.virtual('sender', {
    ref: 'User',
    localField: 'senderId',
    foreignField: '_id',
    justOne: true
});

notificationSchema.pre([/^find/, 'findOneAndUpdate', 'findOneAndDelete'], function() {
    this.populate([
        { path: 'recipient', select: '-password -__v -createdAt -updatedAt' },
        { path: 'sender', select: '-password -__v -createdAt -updatedAt' },
    ]);
});

notificationSchema.post('save', function(query) {
    query.populate([
        { path: 'recipient', select: '-password -__v -createdAt -updatedAt' },
        { path: 'sender', select: '-password -__v -createdAt -updatedAt' },
    ]);
});

const NotificationModel = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

module.exports = NotificationModel;