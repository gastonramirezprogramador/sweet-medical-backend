const { z } = require('zod')
const { createIdSchema, requiredText } = require('./base')

const patientSchema = z.object({
    dni: z.string({required_error: "El DNI es obligatorio"}),
    name: requiredText("name"),
    providerId: createIdSchema("provider"),
    planId: createIdSchema("plan"),
    username: z.string().min(3, "El username debe tener al menos 3 caracteres"),
    email: z.string({ required_error: "El email es obligatorio" }).email("El email no es válido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional()
});

const patientCancelReasonSchema = z.object({
    reason: requiredText("reason"),
});

const patientRescheduleSchema = z.object({
    newDate: z.string().datetime({ message: "El campo newDate debe ser una fecha ISO válida" }),
    newAvailabilityId: createIdSchema('availability'),
    reason: z.string().optional()
})

const patientConfirmSchema = z.object({
    accept: z.coerce.boolean({message: "El campo accept debe ser un boolean válido"})
})

const patientReserveSchema = z.object({
    doctorId: createIdSchema("doctor"),
    availabilityId: createIdSchema('availability'),
	locationId: createIdSchema('location'),
    procedureId: createIdSchema('procedure').optional(),
	specialtyId: createIdSchema('specialty').optional(),
    costs: z.number({ invalid_type_error: "El campo costs debe ser un número" }).positive({ message: "El importe debe ser un número positivo" }).optional(),
    startsAt: z.string().datetime({ message: "El campo startsAt debe ser una fecha ISO válida" })
})

module.exports = {
    patientSchema,
    patientCancelReasonSchema,
    patientRescheduleSchema,
    patientConfirmSchema,
    patientReserveSchema
};
