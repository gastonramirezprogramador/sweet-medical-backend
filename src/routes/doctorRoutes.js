const express = require('express');
const DoctorController = require('../controllers/doctorController');
const requireRole = require('../middlewares/roleMiddleware');
const doctorOwnership = require('../middlewares/doctorOwnershipMiddleware');
const doctorReadOwnership = require('../middlewares/doctorReadOwnershipMiddleware');
const { Role } = require('../domain/Role');

const doctorController = DoctorController.instance();
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Gestión de médicos
 */

/**
 * @swagger
 * /doctors:
 *   get:
 *     summary: Obtener todos los médicos
 *     tags: [Doctors]
 *     responses:
 *       200:
 *         description: Lista de médicos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Doctor'
 *   post:
 *     summary: Crear un nuevo médico
 *     tags: [Doctors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDoctorRequest'
 *     responses:
 *       201:
 *         description: Médico creado correctamente
 *       400:
 *         description: Datos inválidos o matrícula ya existe
 *       500:
 *         description: Error del servidor
 */
router.route('/')
  .get((req, res) => doctorController.getDoctors(req, res))
  .post(requireRole(Role.DOCTOR), (req, res) => doctorController.createDoctor(req, res));

/**
 * @swagger
 * /doctors/{id}:
 *   get:
 *     summary: Obtener un médico por ID
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     responses:
 *       200:
 *         description: Médico encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Doctor'
 *       404:
 *         description: Médico no encontrado
 *   put:
 *     summary: Actualizar un médico (reemplazo completo)
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Doctor'
 *     responses:
 *       200:
 *         description: Médico actualizado correctamente
 *       404:
 *         description: Médico no encontrado
 *   patch:
 *     summary: Actualizar un médico (actualización parcial)
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Doctor'
 *     responses:
 *       200:
 *         description: Médico actualizado correctamente
 *       404:
 *         description: Médico no encontrado
 *   delete:
 *     summary: Eliminar un médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     responses:
 *       200:
 *         description: Médico eliminado correctamente
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id')
  .get(requireRole(Role.DOCTOR, Role.PATIENT), doctorReadOwnership, (req, res) => doctorController.getDoctorById(req, res))
  .put(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.updateDoctor(req, res))
  .patch(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.updateDoctor(req, res))
  .delete(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.deleteDoctor(req, res));

/**
 * @swagger
 * /doctors/{id}/services:
 *   get:
 *     summary: Obtener las especialidades y prácticas de un médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     responses:
 *       200:
 *         description: Lista de servicios del médico (especialidades y prácticas)
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id/services')
  .get((req, res) => doctorController.getDoctorServices(req, res));

/**
 * @swagger
 * /doctors/{id}/specialties:
 *   post:
 *     summary: Agregar una especialidad al médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               specialtyId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a01"
 *     responses:
 *       200:
 *         description: Especialidad agregada correctamente
 *       404:
 *         description: Médico no encontrado
 * /doctors/{id}/specialties/{specialtyId}:
 *   delete:
 *     summary: Eliminar una especialidad del médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: path
 *         name: specialtyId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la especialidad a eliminar
 *     responses:
 *       200:
 *         description: Especialidad eliminada correctamente
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id/specialties')
  .post(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.addSpecialty(req, res));

router.route('/:id/specialties/:specialtyId')
  .delete(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.removeSpecialty(req, res));

/**
 * @swagger
 * /doctors/{id}/procedures:
 *   post:
 *     summary: Agregar una práctica al médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               procedureId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a01"
 *     responses:
 *       200:
 *         description: Práctica agregada correctamente
 *       404:
 *         description: Médico no encontrado
 * /doctors/{id}/procedures/{procedureId}:
 *   delete:
 *     summary: Eliminar una práctica del médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: path
 *         name: procedureId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la práctica a eliminar
 *     responses:
 *       200:
 *         description: Práctica eliminada correctamente
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id/procedures')
  .post(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.addProcedure(req, res));

router.route('/:id/procedures/:procedureId')
  .delete(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.removeProcedure(req, res));

/**
 * @swagger
 * /doctors/{id}/locations:
 *   post:
 *     summary: Agregar una sede al médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               locationId:
 *                 type: string
 *                 example: "664f1b2e9f1b2c001c8e4a01"
 *     responses:
 *       200:
 *         description: Sede agregada correctamente
 *       404:
 *         description: Médico no encontrado
 * /doctors/{id}/locations/{locationId}:
 *   delete:
 *     summary: Eliminar una sede del médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: path
 *         name: locationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la sede a eliminar
 *     responses:
 *       200:
 *         description: Sede eliminada correctamente
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id/locations')
  .post(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.addLocation(req, res));

router.route('/:id/locations/:locationId')
  .delete(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.removeLocation(req, res));

/**
 * @swagger
 * /doctors/{id}/patients/{patientId}/appointments:
 *   get:
 *     summary: Consultar historial de turnos de un paciente atendido por el médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del paciente
 *     responses:
 *       200:
 *         description: Historial de turnos del paciente
 *       404:
 *         description: Médico o paciente no encontrado
 */
router.route('/:id/patients/:patientId/appointments')
  .get(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.getPatientHistory(req, res));

/**
 * @swagger
 * /doctors/{id}/availabilities:
 *   get:
 *     summary: Consultar disponibilidades del médico
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: query
 *         name: service
 *         schema:
 *           type: string
 *         description: ID de la especialidad o práctica para filtrar
 *     responses:
 *       200:
 *         description: Disponibilidades del médico
 *       404:
 *         description: Médico no encontrado
 */
router.route('/:id/availabilities')
  .get((req, res) => doctorController.getAvailabilitiesByService(req, res));

/**
 * @swagger
 * /doctors/{id}/appointments/{appointmentId}/cancel:
 *   patch:
 *     summary: Cancelar un turno (por el médico)
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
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
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Paro de colectivos"
 *               cancelledAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-05-10T08:30:00.000Z"
 *     responses:
 *       200:
 *         description: Turno cancelado por el médico
 *       400:
 *         description: Estado inválido o datos incorrectos
 *       404:
 *         description: Turno no encontrado
 */
router.route('/:id/appointments/:appointmentId/cancel')
  .patch(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.cancelAppointment(req, res));

/**
 * @swagger
 * /doctors/{id}/appointments/{appointmentId}/reschedule:
 *   post:
 *     summary: Reprogramar un turno (por el médico)
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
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
 *             required:
 *               - newDate
 *             properties:
 *               newDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-05-16T16:00:00.000Z"
 *               newAvailabilityId:
 *                 type: string
 *                 example: "69fea90c3104d8b320cb338b"
 *               reason:
 *                 type: string
 *                 example: "Paro de transporte"
 *     responses:
 *       200:
 *         description: Turno reprogramado correctamente
 *       400:
 *         description: Estado inválido o datos incorrectos
 *       404:
 *         description: Turno no encontrado
 */
router.route('/:id/appointments/:appointmentId/reschedule')
  .post(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.rescheduleAppointment(req, res));

/**
 * @swagger
 * /doctors/{id}/appointments/{appointmentId}/complete:
 *   patch:
 *     summary: Completa un turno (por el médico)
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del turno
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               accept:
 *                 type: string
 *                 example: "true"
 *     responses:
 *       200:
 *         description: Turno completado por el médico
 *       400:
 *         description: Estado inválido
 *       404:
 *         description: Turno no encontrado
 */
router.route('/:id/appointments/:appointmentId/complete')
  .patch(requireRole(Role.DOCTOR), doctorOwnership, (req, res) => doctorController.completeAppointment(req, res));

/**
 * @swagger
 * components:
 *   schemas:
 *     Doctor:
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
 *         userId:
 *           type: string
 *           example: "664f1b2e9f1b2c001c8e4a00"
 *         specialties:
 *           type: array
 *           items:
 *             type: string
 *           example: ["664f1b2e9f1b2c001c8e4a02"]
 *         procedures:
 *           type: array
 *           items:
 *             type: string
 *           example: ["664f1b2e9f1b2c001c8e4a03"]
 *         locations:
 *           type: array
 *           items:
 *             type: string
 *           example: ["664f1b2e9f1b2c001c8e4a04"]
 *     CreateDoctorRequest:
 *       type: object
 *       required:
 *         - tuition
 *         - name
 *         - username
 *       properties:
 *         tuition:
 *           type: string
 *           example: "MN-12345"
 *         name:
 *           type: string
 *           example: "Dr. Juan Pérez"
 *         username:
 *           type: string
 *           example: "dr.juanperez"
 *         password:
 *           type: string
 *           example: "123456"
 *           description: "Contraseña del usuario (por defecto: 123456)"
 *         specialties:
 *           type: array
 *           items:
 *             type: string
 *           example: []
 *         procedures:
 *           type: array
 *           items:
 *             type: string
 *           example: []
 *         locations:
 *           type: array
 *           items:
 *             type: string
 *           example: []
 */

module.exports = router;
