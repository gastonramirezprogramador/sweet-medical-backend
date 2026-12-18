const { z } = require('zod')

const createIdSchema = (entityName) => {
	return z.string({
		required_error: `El ID de ${entityName} es obligatorio`,
		invalid_type_error: `El ID de ${entityName} debe ser un texto`
	})
		.trim()
		.min(1, `El ID de ${entityName} es obligatorio`);
};

const requiredText = fieldName => z.string({
	required_error: `El campo ${fieldName} es obligatorio`,
	invalid_type_error: `El campo ${fieldName} debe ser un texto`
})
	.trim()
	.min(1, `El campo ${fieldName} es obligatorio`);

module.exports = { createIdSchema, requiredText }