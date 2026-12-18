/**
 * @jest-environment node
 */
const { Notification } = require('../../src/domain/Notification');

describe('Notification domain entity', () => {
    const notificationData = {
        id: '1',
        recipientId: 'user-123',
        senderId: 'doctor-456',
        message: 'Tu turno ha sido confirmado por el medico.',
    };

    test('crea una notificacion correctamente con los datos requeridos', () => {
        const notification = new Notification(notificationData);

        expect(notification.recipientId).toBe('user-123');
        expect(notification.senderId).toBe('doctor-456');
        expect(notification.message).toBe('Tu turno ha sido confirmado por el medico.');
        expect(notification.isRead).toBe(false);
        expect(notification.readAt).toBeNull();
    });

    test('marca una notificacion como leida correctamente', () => {
        const notification = new Notification(notificationData);

        const read = notification.markAsRead();

        expect(read.isRead).toBe(true);
        expect(read.readAt).not.toBeNull();
    });

    test('marca una notificacion como no leida correctamente', () => {
        const notification = new Notification({
            ...notificationData,
            isRead: true,
            readAt: '2026-01-01T10:00:00.000Z',
        });

        const unread = notification.markAsUnread();

        expect(unread.isRead).toBe(false);
        expect(unread.readAt).toBeNull();
    });

    test('lanza error al intentar marcar como leida una notificacion ya leida', () => {
        const notification = new Notification({ ...notificationData, isRead: true });

        expect(() => {
            notification.markAsRead();
        }).toThrow(/ya fue leida/);
    });

    test('lanza error al intentar marcar como no leida una notificacion ya no leida', () => {
        const notification = new Notification(notificationData);

        expect(() => {
            notification.markAsUnread();
        }).toThrow(/sin leer/);
    });

    test('lanza error si no tiene recipientId', () => {
        expect(() => {
            new Notification({ senderId: 'x', message: 'hola' });
        }).toThrow(/recipientId/);
    });

    test('lanza error si no tiene message', () => {
        expect(() => {
            new Notification({ recipientId: 'x', senderId: 'y' });
        }).toThrow(/message/);
    });
});
