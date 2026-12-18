const NotificationModel = require("../models/notificationModel");

class NotificationRepository {
	getNotifications() {
		return NotificationModel.find()
			.then(notifications => {
				return notifications.map(notification => notification.toJSON());
			});
	}

	getNotificationById(id) {
		return NotificationModel.findById(id)
			.then(notification => {
				return notification ? notification.toJSON() : null;
			});
	}

	createNotification(payload) {
		const newNotification = new NotificationModel(payload);
		return newNotification.save()
			.then(notification => {
				return notification ? notification.toJSON() : null;
			});
	}

	updateNotification(id, payload) {
		return NotificationModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(notification => {
				return notification ? notification.toJSON() : null;
			});
	}

	deleteNotification(id) {
		return NotificationModel.findByIdAndDelete(id)
			.then(notification => {
				return notification ? notification.toJSON() : null;
			});
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = NotificationRepository;