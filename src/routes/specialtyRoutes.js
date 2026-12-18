const express = require('express');
const SpecialtyController = require('../controllers/specialtyController');

const specialtyController = SpecialtyController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Specialties
 *   description: Especialidades médicas
 */

/**
 * @swagger
 * /specialties:
 *   get:
 *     summary: Obtener todas las especialidades médicas
 *     tags: [Specialties]
 *     responses:
 *       200:
 *         description: Lista de especialidades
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
 *                     example: "Cardiología"
 */
router.route('/')
    .get((req, res) => specialtyController.getSpecialties(req, res));

module.exports = router;