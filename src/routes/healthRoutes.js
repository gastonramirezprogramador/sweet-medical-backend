const express = require('express');
const HealthController = require('../controllers/healthController');

const healthController = HealthController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Health
 *   description: Estado del sistema
 */

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Verificar el estado del sistema
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: El sistema está funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "ok"
 */
router.route('/')
    .get((req, res) => healthController.getSystemStatus(req, res));

module.exports = router;