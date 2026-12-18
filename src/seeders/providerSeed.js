const { faker } = require('@faker-js/faker');
const ProviderModel = require('../models/providerModel');

const seedProviders = (plans) => {
    const providersList = [
        { name: 'OSDE' },
        { name: 'Galeno' },
        { name: 'Swiss Medical' },
        { name: 'Sancor Salud' },
        { name: 'Medicus' }
    ];

    const providers = providersList.map((provider) => ({
        name: provider.name,
        plans: faker.helpers.arrayElements(plans).map(p => p._id)
    }));

    return ProviderModel.insertMany(providers);
};

module.exports = seedProviders;