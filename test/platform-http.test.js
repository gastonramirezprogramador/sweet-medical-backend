const request = require('supertest');

const app = require('../src/app');
const { runSeeder } = require('../src/seeders');
const { DayOfWeek } = require('../src/domain/DayOfWeek');
const { generateTestToken } = require('./utils/authHelper');
const { Role } = require('../src/domain/Role');

describe('Platform HTTP API', () => {
	beforeEach(() => {
        return runSeeder();
    });

	test('GET /health returns a liveness payload', () => {
		return request(app)
			.get('/health')
			.then(response => {
				expect(response.status).toBe(200);

				expect(response.body).toEqual({
					status: 'ok',
					message: 'Sweet Medical API is running smoothly'
				});
			});
	});

	test('creates, lists, updates and deletes an availability through the HTTP API', () => {
		const token = generateTestToken([Role.DOCTOR]);

		return request(app)
			.get('/doctors')
			.set('Authorization', `Bearer ${token}`)
			.then(doctorsResponse => {
				expect(doctorsResponse.status).toBe(200);
				const doctor = doctorsResponse.body[0];
				const doctorId = doctor.id;

				return request(app)
					.post('/availabilities')
					.set('Authorization', `Bearer ${token}`)
					.send({
						doctorId: doctorId,
						dayOfWeek: DayOfWeek.SUNDAY,
						hourFrom: '10:30',
						hourTo: '11:00'
					})
					.then(createResponse => {
						expect(createResponse.status).toBe(201);
						expect(createResponse.body.doctorId).toBe(doctorId);

						const createdId = createResponse.body.id;

						return request(app)
							.get('/availabilities')
							.set('Authorization', `Bearer ${token}`)
							.query({ doctorId: doctorId })
							.then(listResponse => {
								expect(listResponse.status).toBe(200);
								expect(listResponse.body).toEqual(
									expect.arrayContaining([
										expect.objectContaining({ id: createdId })
									])
								);

								return { createdId, doctorId };
							});
					});
			})
			.then(({ createdId, doctorId }) => {
				return request(app)
					.put(`/availabilities/${createdId}`)
					.set('Authorization', `Bearer ${token}`)
					.send({
						doctorId: doctorId,
						dayOfWeek: DayOfWeek.SUNDAY,
						hourFrom: '11:00',
						hourTo: '12:00'
					})
					.then(updateResponse => {
						expect(updateResponse.status).toBe(200);
						expect(updateResponse.body.hourFrom).toBe('11:00');

						return createdId;
					});
			})
			.then(createdId => {
				return request(app)
					.delete(`/availabilities/${createdId}`)
					.set('Authorization', `Bearer ${token}`)
					.then(deleteResponse => {
						expect(deleteResponse.status).toBe(200);
						expect(deleteResponse.body.id).toBe(createdId);
					});
			});
	});
});
