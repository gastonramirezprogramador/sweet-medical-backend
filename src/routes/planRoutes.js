const express = require('express');
const PlanController = require('../controllers/planController');

const planController = PlanController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Plans
 *   description: Planes de obra social
 */

/**
 * @swagger
 * /plans:
 *   get:
 *     summary: Obtener todos los planes de obra social
 *     tags: [Plans]
 *     responses:
 *       200:
 *         description: Lista de planes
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
 *                     example: "Plan Gold"
 *                   providerId:
 *                     type: string
 *                     example: "664f1b2e9f1b2c001c8e4a02"
 */
router.route('/')
    .get((req, res) => planController.getPlans(req, res));

module.exports = router;