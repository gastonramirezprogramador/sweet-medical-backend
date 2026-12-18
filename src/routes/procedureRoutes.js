const express = require('express');
const ProcedureController = require('../controllers/procedureController');

const procedureController = ProcedureController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Procedures
 *   description: Prácticas médicas
 */

/**
 * @swagger
 * /procedures:
 *   get:
 *     summary: Obtener todas las prácticas médicas
 *     tags: [Procedures]
 *     responses:
 *       200:
 *         description: Lista de prácticas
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
 *                     example: "Electrocardiograma"
 *                   durationMinutes:
 *                     type: number
 *                     example: 30
 *                   basePrice:
 *                     type: number
 *                     example: 5000
 */
router.route('/')
    .get((req, res) => procedureController.getProcedures(req, res));

module.exports = router;