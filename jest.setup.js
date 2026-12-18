const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');

faker.seed(123);

beforeAll(() => {
    return mongoose.connect(process.env.MONGO_URI);
}, 30000); // <--- 30s timeout

afterAll(() => {
    return mongoose.disconnect();
});

afterEach(() => {
    const collections = mongoose.connection.collections;
    const promises = Object.keys(collections).map((key) => {
        return collections[key].deleteMany();
    });

    return Promise.all(promises);
});