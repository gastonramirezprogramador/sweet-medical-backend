const express = require('express');
const AppointmentController = require('../controllers/appointmentController');

const appointmentController = AppointmentController.instance();

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Gestión de turnos médicos
 */

/**
 * @swagger
 * /appointments:
 *   get:
 *     tags: [Appointments]
 *     operationId: listAppointments
 *     summary: Listar turnos
 *     responses:
 *       200: { description: Listado de turnos, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Appointment' } } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *   post:
 *     tags: [Appointments]
 *     operationId: createAppointment
 *     summary: Crear turno
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AppointmentCreateRequest' }
 *     responses:
 *       201: { description: Turno creado, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Datos inválidos, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       409: { description: Conflicto, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     operationId: getAppointmentById
 *     summary: Obtener turno por id
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Turno encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}/cancel:
 *   patch:
 *     tags: [Appointments]
 *     operationId: cancelAppointment
 *     summary: Cancelar turno (por paciente)
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "No puedo asistir"
 *     responses:
 *       200: { description: Turno cancelado, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}/confirm:
 *   post:
 *     tags: [Appointments]
 *     operationId: confirmAppointment
 *     summary: Confirmar turno
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Turno confirmado, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}/complete:
 *   post:
 *     tags: [Appointments]
 *     operationId: completeAppointment
 *     summary: Marcar turno como realizado
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Turno completado, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}/reschedule:
 *   post:
 *     tags: [Appointments]
 *     operationId: rescheduleAppointment
 *     summary: Reprogramar turno (por paciente)
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AppointmentRescheduleRequest' }
 *     responses:
 *       200: { description: Turno reprogramado, content: { application/json: { schema: { type: object, properties: { original: { $ref: '#/components/schemas/Appointment' }, newAppointment: { $ref: '#/components/schemas/Appointment' } } } } } }
 *       400: { description: Datos o estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *   patch:
 *     tags: [Appointments]
 *     operationId: rescheduleAppointmentByDoctor
 *     summary: Reprogramar turno (por médico)
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AppointmentRescheduleRequest' }
 *     responses:
 *       200: { description: Turno reprogramado por médico, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Datos o estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 * /appointments/{id}/cancel-doctor:
 *   patch:
 *     tags: [Appointments]
 *     operationId: cancelAppointmentByDoctor
 *     summary: Cancelar turno (por médico)
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "El médico no puede asistir"
 *     responses:
 *       200: { description: Turno cancelado por médico, content: { application/json: { schema: { $ref: '#/components/schemas/Appointment' } } } }
 *       400: { description: Estado inválido, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       404: { description: Turno no encontrado, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       500: { description: Error interno, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: "Mensaje de error descriptivo"
 *     DoctorSnapshot:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a01"
 *         name:
 *           type: string
 *           example: "Dr. Juan Pérez"
 *         tuition:
 *           type: string
 *           example: "MN-12345"
 *     PatientSnapshot:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         name:
 *           type: string
 *           example: "María García"
 *         dni:
 *           type: string
 *           example: "30123456"
 *     LocationSnapshot:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 *         name:
 *           type: string
 *           example: "Sede Palermo"
 *         address:
 *           type: string
 *           example: "Av. Santa Fe 1234"
 *     ProcedureSnapshot:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a04"
 *         name:
 *           type: string
 *           example: "Consulta Cardiología"
 *         code:
 *           type: string
 *           example: "CARD-01"
 *         durationMinutes:
 *           type: integer
 *           example: 30
 *         procedureFee:
 *           type: number
 *           example: 5000
 *     Appointment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a10"
 *         doctor:
 *           $ref: '#/components/schemas/DoctorSnapshot'
 *         patient:
 *           $ref: '#/components/schemas/PatientSnapshot'
 *         location:
 *           $ref: '#/components/schemas/LocationSnapshot'
 *         procedure:
 *           $ref: '#/components/schemas/ProcedureSnapshot'
 *         availabilityId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a05"
 *         costs:
 *           type: number
 *           example: 4500
 *         startsAt:
 *           type: string
 *           format: date-time
 *           example: "2026-06-01T10:00:00.000Z"
 *         status:
 *           type: string
 *           enum: [AVAILABLE, CONFIRMED, CANCELLED, COMPLETED, RESCHEDULED]
 *           example: "CONFIRMED"
 *         cancelledAt:
 *           type: string
 *           format: date-time
 *           example: "2026-05-30T08:00:00.000Z"
 *         cancelReason:
 *           type: string
 *           example: "No puedo asistir"
 *     AppointmentCreateRequest:
 *       type: object
 *       required:
 *         - doctorId
 *         - patientId
 *         - availabilityId
 *         - locationId
 *         - procedureId
 *         - costs
 *         - startsAt
 *       properties:
 *         doctorId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a01"
 *         patientId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         availabilityId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a05"
 *         locationId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 *         procedureId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a04"
 *         costs:
 *           type: number
 *           example: 4500
 *         startsAt:
 *           type: string
 *           format: date-time
 *           example: "2026-06-01T10:00:00.000Z"
 *     AppointmentRescheduleRequest:
 *       type: object
 *       required:
 *         - newDate
 *       properties:
 *         newDate:
 *           type: string
 *           format: date-time
 *           example: "2026-06-16T16:00:00.000Z"
 *         newAvailabilityId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a06"
 *         reason:
 *           type: string
 *           example: "Paro de transporte"
 */

router.route('/')
    .get((req, res) => appointmentController.getAppointments(req, res))
    .post((req, res) => appointmentController.createAppointment(req, res));

router.route('/:id')
    .get((req, res) => appointmentController.getAppointmentById(req, res));

router.route('/:id/cancel')
    .patch((req, res) => appointmentController.cancelAppointment(req, res));

router.route('/:id/confirm')
    .post((req, res) => appointmentController.confirmAppointment(req, res));

router.route('/:id/complete')
    .post((req, res) => appointmentController.completeAppointment(req, res));

router.route('/:id/reschedule')
    .post((req, res) => appointmentController.rescheduleAppointment(req, res))
    .patch((req, res) => appointmentController.rescheduleAppointmentByDoctor(req, res));

module.exports = router;