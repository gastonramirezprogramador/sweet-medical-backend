const { faker } = require('@faker-js/faker');
const PlanModel = require('../models/planModel');
const { CoverageLevel } = require('../domain/CoverageLevel');

const seedPlans = (specialties, procedures) => {
    const levels = Object.values(CoverageLevel).filter(v => typeof v === 'string');

    const plansData = [
        { name: 'Plan Básico' },
        { name: 'Plan Plata' },
        { name: 'Plan Oro' }
    ];

    const plans = plansData.map((plan) => {
        return {
            name: plan.name,
            specialties: specialties.map(s => ({
                specialtyId: s._id,
                level: faker.helpers.arrayElement(levels)
            })),
            procedures: procedures.map(p => ({
                procedureId: p._id,
                level: faker.helpers.arrayElement(levels)
            }))
        };
    });

    return PlanModel.insertMany(plans);
};

module.exports = seedPlans;