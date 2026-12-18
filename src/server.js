require('dotenv').config();

const { connect } = require('./clients/mongoClient.js');
const { PORT } = require('./config');
const app = require('./app');
const logger = require('./utils/logger');

connect()
    .then(() => {
        app.listen(PORT, () => {
            logger.info(`Servidor de Sweet Medical corriendo en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        logger.error(`Failed to connect to DB: ${err.message}`);
        process.exit(1);
    });
