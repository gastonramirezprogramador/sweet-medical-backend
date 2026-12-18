const NotificationRepository = require('../repositories/notificationRepository');
const AppointmentRepository = require('../repositories/appointmentRepository');
const { Notification } = require('../domain/Notification');
const { AppointmentStatus } = require('../domain/AppointmentStatus');
const { NotificationNotFoundError } = require('../errors/notificationErrors');
const mongoose = require('mongoose');

class NotificationService {
	constructor({
		notificationRepository = NotificationRepository.instance(),
		appointmentRepository = AppointmentRepository.instance(),
	} = {}) {
		this.notificationRepository = notificationRepository;
		this.appointmentRepository = appointmentRepository;
	}

    // notificaciones no leídas de un usuario
    getUnreadNotifications(userId) {
    return this.notificationRepository
        .getNotifications()
        .then(notifications => {
            return notifications.filter(n => 
                n.recipientId.toString() === userId.toString() && n.isRead === false
            );
        });
}
    // notificaciones leídas de un usuario
   getReadNotifications(userId) {
    return this.notificationRepository
        .getNotifications()
        .then(notifications => {
            return notifications.filter(n => 
                n.recipientId.toString() === userId.toString() && n.isRead === true
            );
        });
}
    // Marcar una notificación como leída
    markAsRead(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return Promise.reject(new NotificationNotFoundError(id));
        }

        return this.notificationRepository.getNotificationById(id).then(existing => {
            if (!existing) throw new NotificationNotFoundError(id);

            const updated = new Notification(existing).markAsRead().toPrimitives();
            return this.notificationRepository.updateNotification(id, updated);
        });
    }

    // Marcar una notificación como no leída
    markAsUnread(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return Promise.reject(new NotificationNotFoundError(id));
        }

        return this.notificationRepository.getNotificationById(id).then(existing => {
            if (!existing) throw new NotificationNotFoundError(id);

            const updated = new Notification(existing).markAsUnread().toPrimitives();
            return this.notificationRepository.updateNotification(id, updated);
        });
    }

    // Crear una notificación (uso interno desde otros servicios)
    createNotification({ recipientId, senderId, message }) {
        const notification = new Notification({ recipientId, senderId, message });
        return this.notificationRepository.createNotification(notification.toPrimitives());
    }

    // Notificar al médico cuando se reserva un turno
    notifyAppointmentCreated({ doctorId, patientId, patientName, serviceName }) {
        return this.createNotification({
            recipientId: doctorId,
            senderId: patientId,
            message: `El paciente ${patientName} ha solicitado un turno para: ${serviceName}.`,
        });
    }

    // Notificar al paciente cuando el médico confirma el turno
    notifyAppointmentConfirmed({ patientId, doctorId }) {
        return this.createNotification({
            recipientId: patientId,
            senderId: doctorId,
            message: `Tu turno ha sido confirmado por el médico.`,
        });
    }

    // Notificar a la contraparte cuando se cancela un turno
    notifyAppointmentCancelled({ recipientId, senderId, cancelledBy }) {
        const actor = cancelledBy === 'doctor' ? 'el médico' : 'el paciente';
        return this.createNotification({
            recipientId,
            senderId,
            message: `Tu turno ha sido cancelado por ${actor}.`,
        });
    }

    // Recordatorio 1 día antes del turno
    notifyAppointmentReminder({ recipientId, senderId, startsAt }) {
        const dateObj = new Date(startsAt);
        const dd = String(dateObj.getUTCDate()).padStart(2, "0");
        const mm = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
        const yyyy = dateObj.getUTCFullYear();
        const hh = String(dateObj.getUTCHours()).padStart(2, "0");
        const min = String(dateObj.getUTCMinutes()).padStart(2, "0");
        const formattedDate = `${dd}/${mm}/${yyyy} a las ${hh}:${min} hs`;
        return this.createNotification({
            recipientId,
            senderId,
            message: `Recordatorio: tenés un turno programado para el ${formattedDate}.`,
        });
    }

	sendReminders() {
		const tomorrow = new Date();
		tomorrow.setDate(tomorrow.getDate() + 1);
		tomorrow.setHours(0, 0, 0, 0);

		const endOfTomorrow = new Date(tomorrow);
		endOfTomorrow.setHours(23, 59, 59, 999);

		return this.appointmentRepository.getAppointments({
			from: tomorrow.toISOString(),
			to: endOfTomorrow.toISOString(),
			status: AppointmentStatus.CONFIRMED
		}).then(appointments => {
			const promises = appointments.flatMap(appointment => [
				this.notifyAppointmentReminder({
					recipientId: appointment.patient.id,
					senderId: appointment.doctor.id,
					startsAt: appointment.startsAt
				}),
				this.notifyAppointmentReminder({
					recipientId: appointment.doctor.id,
					senderId: appointment.patient.id,
					startsAt: appointment.startsAt
				})
			]);

			return Promise.all(promises).then(notifications => ({
				remindersSent: notifications.length,
				appointmentsFound: appointments.length
			}));
		});
	}

	static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

module.exports = NotificationService;
