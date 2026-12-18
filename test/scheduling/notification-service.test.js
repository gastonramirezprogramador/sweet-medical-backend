const NotificationService = require('../../src/services/notificationService');

// Repositorio falso que simula la base de datos
const makeRepository = (overrides = {}) => ({
    getNotifications: jest.fn().mockResolvedValue([]),
    getNotificationById: jest.fn().mockResolvedValue(null),
    createNotification: jest.fn(payload => Promise.resolve({ id: 'noti-1', ...payload })),
    updateNotification: jest.fn((_id, payload) => Promise.resolve(payload)),
    ...overrides,
});

describe('NotificationService', () => {

    describe('getUnreadNotifications', () => {
        test('retorna solo las notificaciones no leídas del usuario', async () => {
            const userId = 'user-123';
            const notifications = [
                { id: '1', recipientId: userId, senderId: 'other', message: 'Turno confirmado', isRead: false },
                { id: '2', recipientId: userId, senderId: 'other', message: 'Turno cancelado', isRead: true },
                { id: '3', recipientId: 'otro-user', senderId: 'other', message: 'No es mío', isRead: false },
            ];
            const repo = makeRepository({ getNotifications: jest.fn().mockResolvedValue(notifications) });
            const service = new NotificationService({ notificationRepository: repo });

            const result = await service.getUnreadNotifications(userId);

            expect(result).toHaveLength(1);
            expect(result[0].id).toBe('1');
            expect(result[0].isRead).toBe(false);
        });

        test('retorna lista vacía si el usuario no tiene notificaciones no leídas', async () => {
            const repo = makeRepository({ getNotifications: jest.fn().mockResolvedValue([]) });
            const service = new NotificationService({ notificationRepository: repo });

            const result = await service.getUnreadNotifications('user-999');

            expect(result).toHaveLength(0);
        });
    });

    describe('getReadNotifications', () => {
        test('retorna solo las notificaciones leídas del usuario', async () => {
            const userId = 'user-123';
            const notifications = [
                { id: '1', recipientId: userId, senderId: 'other', message: 'Turno confirmado', isRead: false },
                { id: '2', recipientId: userId, senderId: 'other', message: 'Turno cancelado', isRead: true },
            ];
            const repo = makeRepository({ getNotifications: jest.fn().mockResolvedValue(notifications) });
            const service = new NotificationService({ notificationRepository: repo });

            const result = await service.getReadNotifications(userId);

            expect(result).toHaveLength(1);
            expect(result[0].id).toBe('2');
            expect(result[0].isRead).toBe(true);
        });
    });

    describe('markAsRead', () => {
        test('marca una notificación como leída correctamente', async () => {
            const existing = {
                id: '664f1b2e9f1b2c001c8e4a01',
                recipientId: 'user-123',
                senderId: 'doctor-456',
                message: 'Tu turno fue confirmado',
                isRead: false,
                readAt: null,
            };
            const repo = makeRepository({
                getNotificationById: jest.fn().mockResolvedValue(existing),
                updateNotification: jest.fn((_id, payload) => Promise.resolve(payload)),
            });
            const service = new NotificationService({ notificationRepository: repo });

            const result = await service.markAsRead('664f1b2e9f1b2c001c8e4a01');

            expect(result.isRead).toBe(true);
            expect(result.readAt).not.toBeNull();
        });

        test('lanza error si la notificación no existe', async () => {
            const repo = makeRepository({ getNotificationById: jest.fn().mockResolvedValue(null) });
            const service = new NotificationService({ notificationRepository: repo });

            await expect(service.markAsRead('id-inexistente')).rejects.toThrow('no encontrada');
        });
    });

    describe('markAsUnread', () => {
        test('marca una notificacion como no leida correctamente', async () => {
            const existing = {
                id: '664f1b2e9f1b2c001c8e4a01',
                recipientId: 'user-123',
                senderId: 'doctor-456',
                message: 'Tu turno fue confirmado',
                isRead: true,
                readAt: '2026-01-01T10:00:00.000Z',
            };
            const repo = makeRepository({
                getNotificationById: jest.fn().mockResolvedValue(existing),
                updateNotification: jest.fn((_id, payload) => Promise.resolve(payload)),
            });
            const service = new NotificationService({ notificationRepository: repo });

            const result = await service.markAsUnread('664f1b2e9f1b2c001c8e4a01');

            expect(result.isRead).toBe(false);
            expect(result.readAt).toBeNull();
        });

        test('lanza error si la notificacion no existe', async () => {
            const repo = makeRepository({ getNotificationById: jest.fn().mockResolvedValue(null) });
            const service = new NotificationService({ notificationRepository: repo });

            await expect(service.markAsUnread('664f1b2e9f1b2c001c8e4a01')).rejects.toThrow('no encontrada');
        });
    });

    describe('notifyAppointmentCreated', () => {
        test('crea una notificación al médico con el nombre de la práctica', async () => {
            const repo = makeRepository();
            const service = new NotificationService({ notificationRepository: repo });

            await service.notifyAppointmentCreated({
                doctorId: 'doctor-1',
                patientId: 'patient-1',
                patientName: 'Juan Pérez',
                serviceName: 'Consulta Clínica',
            });

            expect(repo.createNotification).toHaveBeenCalledWith(
                expect.objectContaining({
                    recipientId: 'doctor-1',
                    senderId: 'patient-1',
                    message: expect.stringContaining('Consulta Clínica'),
                })
            );
        });
    });

    describe('notifyAppointmentCancelled', () => {
        test('notifica al médico cuando el paciente cancela', async () => {
            const repo = makeRepository();
            const service = new NotificationService({ notificationRepository: repo });

            await service.notifyAppointmentCancelled({
                recipientId: 'doctor-1',
                senderId: 'patient-1',
                cancelledBy: 'patient',
            });

            expect(repo.createNotification).toHaveBeenCalledWith(
                expect.objectContaining({
                    recipientId: 'doctor-1',
                    message: expect.stringContaining('paciente'),
                })
            );
        });

        test('notifica al paciente cuando el médico cancela', async () => {
            const repo = makeRepository();
            const service = new NotificationService({ notificationRepository: repo });

            await service.notifyAppointmentCancelled({
                recipientId: 'patient-1',
                senderId: 'doctor-1',
                cancelledBy: 'doctor',
            });

            expect(repo.createNotification).toHaveBeenCalledWith(
                expect.objectContaining({
                    recipientId: 'patient-1',
                    message: expect.stringContaining('médico'),
                })
            );
        });
    });
});
