const express = require('express');
const AuthController = require('../controllers/authController');

const authController = AuthController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autenticación del sistema
 */

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Iniciar sesión de usuario
 *     tags: [Auth]
 *     consumes:
 *       - application/json
 *     parameters:
 *       - in: body
 *         name: body
 *         required: true
 *         schema:
 *           type: object
 *           required: [username, password]
 *           properties:
 *             username: { type: string, example: "username" }
 *             password: { type: string, format: password, example: "password123" }
 *     responses:
 *       200:
 *         description: Login exitoso. Retorna accessToken y setea cookie de refreshToken.
 *       401:
 *         description: Credenciales inválidas.
 */

router.route('/login')
    .post((req, res) => authController.login(req, res));

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Cerrar sesión
 *     tags: [Auth]
 *     description: Elimina la cookie del refreshToken.
 *     responses:
 *       200:
 *         description: Logout exitoso.
 */

router.route('/logout')
    .post((req, res) => authController.logout(req, res));

/**
 * @swagger
 * /refresh:
 *   post:
 *     summary: Renovar accessToken
 *     tags: [Auth]
 *     description: Usa el refreshToken almacenado en cookies para obtener un nuevo accessToken.
 *     responses:
 *       200:
 *         description: Token renovado con éxito.
 *       401:
 *         description: Refresh token inválido o expirado.
 */

router.route('/refresh')
    .post((req, res) => authController.refresh(req, res));

/**
 * @swagger
 * /forgot-password:
 *   post:
 *     summary: Solicitar recuperación de contraseña
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "usuario@email.com"
 *     responses:
 *       200:
 *         description: Se envía el mail si el email está registrado.
 */
router.route('/forgot-password')
    .post((req, res) => authController.forgotPassword(req, res));

/**
 * @swagger
 * /reset-password:
 *   post:
 *     summary: Restablecer contraseña con token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token:
 *                 type: string
 *                 example: "abc123..."
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 example: "nuevaClave123"
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente.
 *       400:
 *         description: Token inválido o expirado.
 */
router.route('/reset-password')
    .post((req, res) => authController.resetPassword(req, res));

module.exports = router;