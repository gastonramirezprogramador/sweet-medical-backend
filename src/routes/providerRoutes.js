const express = require('express');
const ProviderController = require('../controllers/providerController');

const providerController = ProviderController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Providers
 *   description: Obras sociales y prestadores de salud
 */

/**
 * @swagger
 * /providers:
 *   get:
 *     summary: Obtener todas las obras sociales
 *     tags: [Providers]
 *     responses:
 *       200:
 *         description: Lista de obras sociales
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
 *                     example: "OSDE"
 */
router.route('/')
    .get((req, res) => providerController.getProviders(req, res));

module.exports = router;