const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notificationController');

const notificationController = NotificationController.instance();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Gestión de notificaciones de usuarios
 */

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Marcar una notificación como leída
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Notification'
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.patch('/:id/read', (req, res) => notificationController.markAsRead(req, res));

/**
 * @swagger
 * /notifications/{id}/unread:
 *   patch:
 *     summary: Marcar una notificación como no leída
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación marcada como no leída
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Notification'
 *       404:
 *         description: Notificación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.patch('/:id/unread', (req, res) => notificationController.markAsUnread(req, res));

/**
 * @swagger
 * /notifications/reminders:
 *   post:
 *     summary: Enviar recordatorios de turnos para mañana
 *     tags: [Notifications]
 *     responses:
 *       200:
 *         description: Recordatorios enviados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 remindersSent:
 *                   type: number
 *                 appointmentsFound:
 *                   type: number
 *       500:
 *         description: Error del servidor
 */
router.post('/reminders', (req, res) => notificationController.sendReminders(req, res));

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a01"
 *         recipientId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         senderId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 *         message:
 *           type: string
 *           example: "Tu turno ha sido confirmado por el médico."
 *         isRead:
 *           type: boolean
 *           example: false
 *         readAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2025-01-01T10:00:00.000Z"
 */

module.exports = router;
