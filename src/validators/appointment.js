const { z } = require('zod')
const { createIdSchema } = require('./base')

const appointmentSchema = z.object({
	doctorId: createIdSchema("doctor"),
	patientId: createIdSchema("patient"),
	availabilityId: createIdSchema('availability'),
	locationId: createIdSchema('location'),
	procedureId: createIdSchema('procedure').optional(),
	specialtyId: createIdSchema('specialty').optional(),
	costs: z.number().nonnegative({ message: "El importe debe ser 0 o un número positivo" }),
	startsAt: z.string().datetime({ message: "El campo startsAt debe ser una fecha ISO válida" })
}).refine(payload => payload.procedureId || payload.specialtyId, {
	message: 'Debe indicar procedureId o specialtyId para identificar el servicio'
});

const cancelAppointmentSchema = z.object({
	cancelledAt: z.iso.datetime({ message: "El campo cancelledAt debe ser una fecha ISO válida" }).optional(),
	reason: z.string().min(1, 'El motivo de cancelación es obligatorio')
});

const cancelByDoctorSchema = z.object({
	doctorId: createIdSchema('doctor'),
	cancelledAt: z.iso.datetime({ message: "El campo cancelledAt debe ser una fecha ISO válida" }).optional(),
	reason: z.string().min(1, 'El motivo de cancelación es obligatorio')
});

const rescheduleByDoctorSchema = z.object({
	doctorId: createIdSchema('doctor'),
	newDate: z.string().datetime({ message: "El campo newDate debe ser una fecha ISO válida" })
}).strict();

const searchAppointmentSchema = z.object({
	doctorId: createIdSchema('doctor').optional(),
	patientId: createIdSchema('patient').optional(),
	specialtyId: createIdSchema('specialty').optional(),
	procedureId: createIdSchema('procedure').optional(),
	locationId: createIdSchema('location').optional(),
	from: z.iso.datetime({ message: "El campo from debe ser una fecha ISO válida" }).optional(),
	to: z.iso.datetime({ message: "El campo to debe ser una fecha ISO válida" }).optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(50).default(10),
	sort: z.enum(['date_asc', 'date_desc', 'cost_asc', 'cost_desc']).default('date_asc')
}).refine(payload => payload.procedureId || payload.specialtyId, {
	message: 'Debe indicar procedureId o specialtyId para calcular duración y cobertura'
}).refine(payload => new Date(payload.from) <= new Date(payload.to), {
	message: 'El campo from debe ser menor o igual a to'
}).refine(payload => {
	const from = new Date(payload.from);
	const to = new Date(payload.to);
	const maxRangeMs = 31 * 24 * 60 * 60 * 1000;
	return to.getTime() - from.getTime() <= maxRangeMs;
}, {
	message: 'El rango de búsqueda no puede superar 31 días'
});

const rescheduleAppointmentSchema = z.object({
  newDate: z
    .any()
    .refine((value) => !isNaN(Date.parse(value)), {
      message: "El campo newDate debe ser una fecha ISO válida",
    }),
}).strict();

const cancelByDoctorRouteSchema = z.object({
	cancelledAt: z.iso.datetime({ message: "El campo cancelledAt debe ser una fecha ISO válida" }).optional(),
	reason: z.string().min(1, 'El motivo de cancelación es obligatorio')
});

const rescheduleByDoctorRouteSchema = z.object({
	newDate: z.string().datetime({ message: "El campo newDate debe ser una fecha ISO válida" }),
	newAvailabilityId: createIdSchema('availability').optional(),
	reason: z.string().optional()
});

module.exports = {
	appointmentSchema,
	cancelAppointmentSchema,
	cancelByDoctorSchema,
	cancelByDoctorRouteSchema,
	rescheduleByDoctorSchema,
	rescheduleByDoctorRouteSchema,
	searchAppointmentSchema,
	rescheduleAppointmentSchema
};
