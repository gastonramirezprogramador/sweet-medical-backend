const request = require('supertest');
const app = require('../../src/app');
const { generateTestToken } = require('../utils/authHelper');

describe('Appointment search HTTP API', () => {
    test('validates search query before dynamic appointment id routes', () => {
        const token = generateTestToken();

        return request(app)
            .get('/slots')
            .set('Authorization', `Bearer ${token}`)
            .query({
                specialtyId: 'specialty-1',
                from: 'not-a-date',
                to: '2026-05-11T12:00:00.000Z'
            })
            .then(response => {
                expect(response.status).toBe(400);
                expect(response.body.error).toMatch(/from/i);
            });
    });
});
