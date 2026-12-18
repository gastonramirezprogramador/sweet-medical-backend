const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = () => {
    return MongoMemoryServer.create()
        .then((mongod) => {
            global.__MONGOD__ = mongod;
            process.env.MONGO_URI = mongod.getUri();
        })
};