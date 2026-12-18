const express = require('express');
const PatientController = require('../controllers/patientController');
const requireRole = require('../middlewares/roleMiddleware');
const patientOwnership = require('../middlewares/patientOwnershipMiddleware');
const patientReadOwnership = require('../middlewares/patientReadOwnershipMiddleware');
const { Role } = require('../domain/Role');

const patientController = PatientController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Patients
 *   description: Gestión de pacientes
 */

/**
 * @swagger
 * /patients:
 *   get:
 *     summary: Obtener todos los pacientes
 *     tags: [Patients]
 *     responses:
 *       200:
 *         description: Lista de pacientes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Patient'
 *   post:
 *     summary: Crear un nuevo paciente
 *     tags: [Patients]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePatientRequest'
 *     responses:
 *       201:
 *         description: Paciente creado correctamente
 *       400:
 *         description: Datos inválidos o DNI ya existe
 *       500:
 *         description: Error del servidor
 */
router.route('/')
    .get(requireRole(Role.DOCTOR), (req, res) => patientController.getPatients(req, res))
    .post((req, res) => patientController.createPatient(req, res));

/**
 * @swagger
 * /patients/{id}:
 *   get:
 *     summary: Obtener un paciente por ID
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *     responses:
 *       200:
 *         description: Paciente encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Patient'
 *       404:
 *         description: Paciente no encontrado
 */
router.route('/:id')
    .get(requireRole(Role.PATIENT, Role.DOCTOR), patientReadOwnership, (req, res) => patientController.getPatientById(req, res));

/**
 * @swagger
 * /patients/{id}/appointments:
 *   get:
 *     summary: Consultar historial de turnos del paciente
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *     responses:
 *       200:
 *         description: Historial de turnos del paciente
 *       404:
 *         description: Paciente no encontrado
 */
router.route('/:id/appointments')
    .get(requireRole(Role.PATIENT, Role.DOCTOR), (req, res) => patientController.getAppointmentHistory(req, res));

/**
 * @swagger
 * /patients/{id}/appointments:
 *   post:
 *     summary: Reservar un turno
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               doctorId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a01"
 *               availabilityId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a02"
 *               locationId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a03"
 *               procedureId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a04"
 *               startsAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-06-01T10:00:00.000Z"
 *     responses:
 *       201:
 *         description: Turno reservado correctamente
 *       409:
 *         description: No hay disponibilidad para el horario solicitado
 */
router.route('/:id/appointments')
    .post(requireRole(Role.PATIENT), patientOwnership, (req, res) => patientController.reserveAppointment(req, res));

/**
 * @swagger
 * /patients/{id}/appointments/{appointmentId}/cancel:
 *   patch:
 *     summary: Cancelar un turno
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del turno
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
 *       200:
 *         description: Turno cancelado correctamente
 *       409:
 *         description: No se puede cancelar con menos de 1 hora de anticipación
 */
router.route('/:id/appointments/:appointmentId/cancel')
    .patch(requireRole(Role.PATIENT), patientOwnership, (req, res) => patientController.cancelAppointment(req, res));

/**
 * @swagger
 * /patients/{id}/appointments/{appointmentId}/reschedule:
 *   patch:
 *     summary: Solicitar cambio de fecha de turno
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del turno
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               newStartsAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-06-02T10:00:00.000Z"
 *     responses:
 *       200:
 *         description: Cambio de turno solicitado correctamente
 *       409:
 *         description: No se puede modificar el turno
 */
router.route('/:id/appointments/:appointmentId/reschedule')
    .patch(requireRole(Role.PATIENT), patientOwnership, (req, res) => patientController.rescheduleAppointment(req, res));

/**
 * @swagger
 * /patients/{id}/appointments/{appointmentId}/confirm:
 *   patch:
 *     summary: Confirmar cambio de fecha de turno
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del turno
 *     responses:
 *       200:
 *         description: Cambio de turno confirmado correctamente
 *       404:
 *         description: Turno no encontrado
 */
router.route('/:id/appointments/:appointmentId/confirm')
    .patch(requireRole(Role.DOCTOR), (req, res) => patientController.confirmReschedule(req, res));

/**
 * @swagger
 * components:
 *   schemas:
 *     Patient:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a01"
 *         name:
 *           type: string
 *           example: "María García"
 *         dni:
 *           type: string
 *           example: "30123456"
 *         providerId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         planId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 *         userId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a00"
 *     CreatePatientRequest:
 *       type: object
 *       required:
 *         - dni
 *         - name
 *         - providerId
 *         - planId
 *         - username
 *       properties:
 *         dni:
 *           type: string
 *           example: "30123456"
 *         name:
 *           type: string
 *           example: "María García"
 *         providerId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a02"
 *         planId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a03"
 *         username:
 *           type: string
 *           example: "maria.garcia"
 *         password:
 *           type: string
 *           example: "123456"
 *           description: "Contraseña del usuario (por defecto: 123456)"
 */

module.exports = router;