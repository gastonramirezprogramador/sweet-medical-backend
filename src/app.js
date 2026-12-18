const express = require('express');
const router = require('./routes');
const corsMiddleware = require('./middlewares/corsMiddleware');
const morganMiddleware = require('./middlewares/morganMiddleware');
const errorMiddleware = require('./middlewares/errorMiddleware');
const notFoundMiddleware = require('./middlewares/notFoundMiddleware');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./swaggerConfig');

const app = express();

app.use(express.json());
app.use(corsMiddleware);
app.use(morganMiddleware);

// el swagger va antes del router por un tema de orden
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.use(router);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;