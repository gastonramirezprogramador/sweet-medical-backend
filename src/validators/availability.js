const { z } = require('zod')
const { createIdSchema } = require('./base')
const { dayOfWeekSchema } = require('./dayOfWeek')

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const availabilitySchema = z.object({
    doctorId: createIdSchema("doctor"),
    dayOfWeek: dayOfWeekSchema,
    hourFrom: z.string().regex(timeRegex, { message: "El campo hourFrom debe tener un formato HH:mm válido" }),
    hourTo: z.string().regex(timeRegex, { message: "El campo hourTo debe tener un formato HH:mm válido" })
}).refine((data) => {
    return data.hourTo > data.hourFrom;
}, {
    message: "La hora de fin (hourTo) debe ser posterior a la de inicio (hourFrom)",
    path: ["hourTo"]
});

const availabilityUpdateSchema = z.object({
    doctorId: createIdSchema("doctor").optional(),
    dayOfWeek: dayOfWeekSchema.optional(),
    hourFrom: z.string().regex(timeRegex, { message: "El campo hourFrom debe tener un formato HH:mm válido" }).optional(),
    hourTo: z.string().regex(timeRegex, { message: "El campo hourTo debe tener un formato HH:mm válido" }).optional()
}).refine((data) => {
    if (!data.hourFrom || !data.hourTo) return true;
    return data.hourTo > data.hourFrom;
}, {
    message: "La hora de fin (hourTo) debe ser posterior a la de inicio (hourFrom)",
    path: ["hourTo"]
});

module.exports = { availabilitySchema, availabilityUpdateSchema }
