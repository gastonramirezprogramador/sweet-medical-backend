const { faker } = require('@faker-js/faker');
const UserModel = require('../models/userModel');
const Crypt = require('../domain/shared/Crypt');
const { Role } = require('../domain/Role');

const ROLE_COMBINATIONS = [[Role.PATIENT], [Role.DOCTOR], [Role.PATIENT, Role.DOCTOR]];
const MIN_PER_ROLE = 3;

const seedUsers = (quantity = 10) => {
    const guaranteed = [
        ...Array(MIN_PER_ROLE).fill([Role.PATIENT]),
        ...Array(MIN_PER_ROLE).fill([Role.DOCTOR])
    ];
    const extra = Array.from(
        { length: Math.max(0, quantity - guaranteed.length) },
        () => faker.helpers.arrayElement(ROLE_COMBINATIONS)
    );
    const rolesList = faker.helpers.shuffle([...guaranteed, ...extra]);

    const userData = rolesList.map(roles => {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
        const email = `${firstName.toLowerCase()}${lastName.toLowerCase()}@xoxeiulkae.resend.app`;
        return {
            username,
            email,
            password: '123456',
            roles,
            fullName: `${firstName} ${lastName}`
        };
    });

    return Promise.all(
        userData.map(({ fullName, ...user }) =>
            Crypt.hash(user.password).then(hash => ({ ...user, password: hash, fullName }))
        )
    ).then(users => {
        const dbPayload = users.map(({ fullName: _fullName, ...u }) => u);
        return UserModel.insertMany(dbPayload).then(saved =>
            saved.map((doc, i) => ({ ...doc.toObject(), fullName: users[i].fullName }))
        );
    });
};

module.exports = seedUsers;
