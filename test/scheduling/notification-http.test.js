const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../../src/app');
const NotificationModel = require('../../src/models/notificationModel');
const { generateTestToken } = require('../utils/authHelper');
const { Role } = require('../../src/domain/Role');

describe('Notification HTTP routes', () => {
    test('PATCH /notifications/:id/unread marca una notificacion como no leida', async () => {
        const token = generateTestToken([Role.PATIENT]);

        const notification = await NotificationModel.create({
            recipientId: new mongoose.Types.ObjectId(),
            senderId: new mongoose.Types.ObjectId(),
            message: 'Tu turno fue confirmado',
            isRead: true,
            readAt: new Date('2026-01-01T10:00:00.000Z'),
        });

        const response = await request(app)
            .patch(`/notifications/${notification._id.toString()}/unread`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(response.body.isRead).toBe(false);
        expect(response.body.readAt).toBeNull();
    });
});
