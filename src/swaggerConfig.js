const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');
const { PORT } = require('./config');

const options = {
	definition: {
		openapi: '3.0.0',
		info: {
			title: 'Sweet Medical API',
			version: '1.0.0',
			description: 'Documentación de la API de Sweet Medical',
		},
		servers: [
			{
				url: `http://localhost:${PORT}`,
				description: 'Servidor Local',
			},
		],
	},
	apis: [path.join(__dirname, './routes/*.js')],
};

const swaggerSpecs = swaggerJsdoc(options);

module.exports = swaggerSpecs;