const Token = require('../../src/domain/shared/Token');
const { Role } = require('../../src/domain/Role');

const generateTestToken = (roles = [Role.PATIENT, Role.DOCTOR], userId = 'test-user-id') => {
    return Token.generateAccessToken({
        id: userId,
        username: 'testuser',
        roles
    });
};

module.exports = { generateTestToken };
