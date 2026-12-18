const { NotificationAlreadyReadError, NotificationAlreadyUnreadError } = require('../errors/notificationErrors');

class Notification {
    constructor({
        id,
        recipientId,
        senderId,
        message,
        isRead = false,
        readAt = null,
        createdAt = null,
    }) {
        if (!recipientId) throw new Error('El recipientId es obligatorio');
        if (!senderId) throw new Error('El senderId es obligatorio');
        if (!message) throw new Error('El message es obligatorio');

        this.id = id;
        this.recipientId = recipientId;
        this.senderId = senderId;
        this.message = message;
        this.isRead = isRead;
        this.readAt = readAt ? new Date(readAt) : null;
        this.createdAt = createdAt ? new Date(createdAt) : null;
    }

    markAsRead() {
        if (this.isRead) throw new NotificationAlreadyReadError();

        return new Notification({
            ...this.toPrimitives(),
            isRead: true,
            readAt: new Date().toISOString(),
        });
    }

    markAsUnread() {
        if (!this.isRead) throw new NotificationAlreadyUnreadError();

        return new Notification({
            ...this.toPrimitives(),
            isRead: false,
            readAt: null,
        });
    }

    toPrimitives() {
        return {
            id: this.id,
            recipientId: this.recipientId,
            senderId: this.senderId,
            message: this.message,
            isRead: this.isRead,
            readAt: this.readAt ? this.readAt.toISOString() : null,
            createdAt: this.createdAt ? this.createdAt.toISOString() : null,
        };
    }
}

module.exports = { Notification };
