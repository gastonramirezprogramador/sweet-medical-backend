const { z } = require('zod');
const { createIdSchema, requiredText } = require('./base');

const doctorSchema = z.object({
	tuition: requiredText('tuition'),
	name: requiredText('name'),
	username: z.string().min(3, "El username debe tener al menos 3 caracteres"),
	email: z.string({ required_error: "El email es obligatorio" }).email("El email no es válido"),
	password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional(),
	specialties: z.array(createIdSchema('specialty')).optional().default([]),
	procedures: z.array(createIdSchema('procedure')).optional().default([]),
	locations: z.array(createIdSchema('location')).optional().default([])
});

const doctorUpdateSchema = z.object({
	userId: createIdSchema('user').optional(),
	tuition: requiredText('tuition').optional(),
	name: requiredText('name').optional()
}).refine(payload => Object.keys(payload).length > 0, {
	message: 'Debe enviarse al menos un campo para actualizar'
});

const doctorCancelReasonSchema = z.object({
	reason: requiredText("reason"),
});

const doctorRescheduleSchema = z.object({
	newDate: z.string().datetime({ message: "El campo newDate debe ser una fecha ISO válida" }),
	newAvailabilityId: createIdSchema('availability'),
	reason: z.string().optional()
})
const addSpecialtySchema = z.object({
	specialtyId: createIdSchema('specialty')
});

const addProcedureSchema = z.object({
	procedureId: createIdSchema('procedure')
});

const addLocationSchema = z.object({
	locationId: createIdSchema('location')
});

module.exports = {
	doctorSchema,
	doctorUpdateSchema,
	doctorCancelReasonSchema,
	doctorRescheduleSchema,
	addSpecialtySchema,
	addProcedureSchema,
	addLocationSchema
};
