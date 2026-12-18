const { z } = require('zod')
const { DayOfWeek } = require('../domain/DayOfWeek');

const values = Object.values(DayOfWeek).filter(value => typeof value === 'string');
const dayOfWeekSchema = z.enum(values);

module.exports = { dayOfWeekSchema };