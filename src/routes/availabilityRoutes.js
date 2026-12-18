const express = require('express');
const AvailabilityController = require('../controllers/availabilityController');

const availabilityController = AvailabilityController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Availabilities
 *   description: Disponibilidad horaria de los médicos
 */

/**
 * @swagger
 * /availabilities:
 *   get:
 *     summary: Obtener todas las disponibilidades
 *     tags: [Availabilities]
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         schema:
 *           type: string
 *         description: Filtrar por ID del médico
 *     responses:
 *       200:
 *         description: Lista de disponibilidades
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Availability'
 *       500:
 *         description: Error del servidor
 *   post:
 *     summary: Crear una nueva disponibilidad
 *     tags: [Availabilities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Availability'
 *     responses:
 *       201:
 *         description: Disponibilidad creada correctamente
 *       500:
 *         description: Error del servidor
 */
router.route('/')
  .get((req, res) => availabilityController.getAvailabilities(req, res))
  .post((req, res) => availabilityController.createAvailability(req, res));

/**
 * @swagger
 * /availabilities/{id}:
 *   get:
 *     summary: Obtener una disponibilidad por ID
 *     tags: [Availabilities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la disponibilidad
 *     responses:
 *       200:
 *         description: Disponibilidad encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Availability'
 *       404:
 *         description: Disponibilidad no encontrada
 *   put:
 *     summary: Actualizar una disponibilidad
 *     tags: [Availabilities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la disponibilidad
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Availability'
 *     responses:
 *       200:
 *         description: Disponibilidad actualizada correctamente
 *       404:
 *         description: Disponibilidad no encontrada
 *   delete:
 *     summary: Eliminar una disponibilidad
 *     tags: [Availabilities]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la disponibilidad
 *     responses:
 *       200:
 *         description: Disponibilidad eliminada correctamente
 *       404:
 *         description: Disponibilidad no encontrada
 */
router.route('/:id')
  .get((req, res) => availabilityController.getAvailabilityById(req, res))
  .put((req, res) => availabilityController.updateAvailability(req, res))
  .patch((req, res) => availabilityController.updateAvailability(req, res))
  .delete((req, res) => availabilityController.deleteAvailability(req, res));

/**
 * @swagger
 * components:
 *   schemas:
 *     Availability:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a01"
 *         doctorId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         dayOfWeek:
 *           type: string
 *           example: "MONDAY"
 *         startTime:
 *           type: string
 *           example: "09:00"
 *         endTime:
 *           type: string
 *           example: "17:00"
 *         locationId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 */

module.exports = router;