const express = require('express');
const UserController = require('../controllers/userController');
const NotificationController = require('../controllers/notificationController');

const userController = UserController.instance();
const notificationController = NotificationController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Gestión de usuarios del sistema
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener todos los usuarios
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: "664f1b2e9f1b2c001c8e4a01"
 *                   name:
 *                     type: string
 *                     example: "Juan Pérez"
 *                   email:
 *                     type: string
 *                     example: "juan@email.com"
 */
router.route('/')
    .get((req, res) => userController.getUsers(req, res));

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Obtener información del usuario autenticado
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Información del perfil del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "664f1b2e9f1b2c001c8e4a01"
 *                 name:
 *                   type: string
 *                   example: "Juan Pérez"
 *                 email:
 *                   type: string
 *                   example: "juan@email.com"
 *       401:
 *         description: No autorizado (Token faltante o inválido)
 */
router.route('/me')
    .get((req, res) => userController.getCurrentUser(req, res));

/**
 * @swagger
 * /users/{userId}/notifications:
 *   get:
 *     summary: Obtener notificaciones de un usuario
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *       - in: query
 *         name: read
 *         required: false
 *         schema:
 *           type: boolean
 *         description: "true para leídas, false para no leídas"
 *     responses:
 *       200:
 *         description: Lista de notificaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Notification'
 *       500:
 *         description: Error del servidor
 */
router.route('/:userId/notifications')
    .get((req, res) => notificationController.getNotifications(req, res));

module.exports = router;