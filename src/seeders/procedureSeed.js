const { faker } = require('@faker-js/faker');
const ProcedureModel = require('../models/procedureModel');

const seedProcedures = () => {
    const medicalProcedures = [
        'Consulta Médica General',
        'Electrocardiograma (ECG)',
        'Extracción de Sangre',
        'Ecografía Abdominal',
        'Radiografía de Tórax',
        'Sutura de Herida Simple',
        'Nebulización',
        'Control de Tensión Arterial'
    ];

    const procedures = medicalProcedures.map((name, index) => ({
        code: `PRO-${100 + index}`, 
        name: name,
        durationMinutes: faker.helpers.arrayElement([15, 30, 45, 60, 90, 120]),
        procedureFee: faker.number.int({ min: 1000, max: 5000 })
    }));

    return ProcedureModel.insertMany(procedures);
};

module.exports = seedProcedures;