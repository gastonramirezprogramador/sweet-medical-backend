const express = require('express');
const AppointmentController = require('../controllers/appointmentController');

const appointmentController = AppointmentController.instance();

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Slots
 *   description: Búsqueda de slots virtuales disponibles
 */

/**
 * @swagger
 * /slots:
 *   get:
 *     tags: [Slots]
 *     operationId: searchSlots
 *     summary: Buscar slots disponibles por filtros y cobertura
 *     parameters:
 *       - { name: doctorId, in: query, required: false, schema: { type: string } }
 *       - { name: patientId, in: query, required: false, schema: { type: string } }
 *       - { name: specialtyId, in: query, required: false, schema: { type: string } }
 *       - { name: procedureId, in: query, required: false, schema: { type: string } }
 *       - { name: locationId, in: query, required: false, schema: { type: string } }
 *       - { name: from, in: query, required: true, schema: { type: string, format: date-time } }
 *       - { name: to, in: query, required: true, schema: { type: string, format: date-time } }
 *       - { name: page, in: query, required: false, schema: { type: integer, default: 1 } }
 *       - { name: limit, in: query, required: false, schema: { type: integer, default: 10 } }
 *       - { name: sort, in: query, required: false, schema: { type: string, enum: ['date_asc', 'date_desc', 'cost_asc', 'cost_desc'], default: 'date_asc' } }
 *     responses:
 *       200: { description: Resultado de búsqueda, content: { application/json: { schema: { type: object } } } }
 *       400: { description: Filtros inválidos, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 */
router.route('/')
	.get((req, res) => appointmentController.searchAppointments(req, res));

module.exports = router;
