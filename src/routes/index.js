const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const healthRouter = require('./healthRoutes');
const authRouter = require('./authRoutes');
const appointmentRouter = require('./appointmentRoutes');
const doctorRouter = require('./doctorRoutes');
const availabilityRouter = require('./availabilityRoutes');
const userRouter = require('./userRoutes');
const patientRouter = require('./patientRoutes');
const locationRouter = require('./locationRoutes');
const providerRouter = require('./providerRoutes');
const planRouter = require('./planRoutes');
const specialtyRouter = require('./specialtyRoutes');
const procedureRouter = require('./procedureRoutes');
const notificationRouter = require('./notificationRoutes');
const slotsRouter = require('./slotsRoutes');

const router = express.Router();

// NOTE: En este archivo se definiran todos los requires de las rutas de cada controlador.
// router.use("/users", userRouter);

const setupPublicRoutes = () => {
    router.use('/health', healthRouter);
    router.use('/auth', authRouter);
};

const setupPrivateRoutes = () => {
    router.use(authMiddleware);
    
    router.use("/appointments", appointmentRouter);
    router.use("/doctors", doctorRouter);
    router.use('/availabilities', availabilityRouter);
    router.use('/users', userRouter);
    router.use('/patients', patientRouter);
    router.use('/locations', locationRouter);
    router.use('/providers', providerRouter);
    router.use('/plans', planRouter);
    router.use('/specialties', specialtyRouter);
    router.use('/procedures', procedureRouter);
    router.use('/notifications', notificationRouter);
    router.use('/slots', slotsRouter);
};

setupPublicRoutes();
setupPrivateRoutes();

module.exports = router;