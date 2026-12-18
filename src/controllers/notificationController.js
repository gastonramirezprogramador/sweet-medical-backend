const NotificationService = require('../services/notificationService');

class NotificationController {
    constructor({
        notificationService = NotificationService.instance(),
    } = {}) {
        this.notificationService = notificationService;
    }

    // Nuevo endpoint: GET /users/:userId/notifications?read=true|false
    getNotifications(req, res) {
        const { userId } = req.params;
        const { read } = req.query;

        // Si read no se especifica, devolvemos todas
        if (read === undefined) {
            return Promise.all([
                this.notificationService.getUnreadNotifications(userId),
                this.notificationService.getReadNotifications(userId)
            ])
            .then(([unread, read]) => res.status(200).json([...unread, ...read]))
        }

        // Si read=true devolvemos leídas, si read=false devolvemos no leídas
        const isRead = read === 'true';
        const method = isRead
            ? this.notificationService.getReadNotifications(userId)
            : this.notificationService.getUnreadNotifications(userId);

        return method
            .then(notifications => res.status(200).json(notifications))
    }

    // Mantener los métodos anteriores por compatibilidad
    getUnread(req, res) {
        const { userId } = req.params;
        return this.notificationService
            .getUnreadNotifications(userId)
            .then(notifications => res.status(200).json(notifications))
    }

    getRead(req, res) {
        const { userId } = req.params;
        return this.notificationService
            .getReadNotifications(userId)
            .then(notifications => res.status(200).json(notifications))
    }

	markAsRead(req, res) {
		const { id } = req.params;
		return this.notificationService
			.markAsRead(id)
			.then(notification => res.status(200).json(notification));
	}

	markAsUnread(req, res) {
		const { id } = req.params;
		return this.notificationService
			.markAsUnread(id)
			.then(notification => res.status(200).json(notification));
	}

	sendReminders(req, res) {
		return this.notificationService
			.sendReminders()
			.then(result => res.status(200).json(result))
	}

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

module.exports = NotificationController;
