module.exports = {
    transformIgnorePatterns: [
        "node_modules/(?!(@faker-js/faker)/)"
    ],
    moduleNameMapper: {
        '^@faker-js/faker$': '@faker-js/faker'
    },
    globalSetup: '<rootDir>/test/setup.js',
    globalTeardown: '<rootDir>/test/teardown.js',
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js']
};