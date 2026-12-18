const express = require('express');
const LocationController = require('../controllers/locationController');

const locationController = LocationController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Sedes de atención médica
 */

/**
 * @swagger
 * /locations:
 *   get:
 *     summary: Obtener todas las sedes de atención
 *     tags: [Locations]
 *     responses:
 *       200:
 *         description: Lista de sedes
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
 *                     example: "Sede Centro"
 *                   address:
 *                     type: string
 *                     example: "Av. Corrientes 1234, Buenos Aires"
 */
router.route('/')
    .get((req, res) => locationController.getLocations(req, res));

module.exports = router;