const { describe, expect, test } = require('@jest/globals');
const DoctorService = require('../../src/services/doctorService');
const { DoctorNotFoundError } = require('../../src/errors/doctorErrors');
const { ServiceNotFoundError } = require('../../src/errors/serviceErrors');

describe('DoctorService - services management', () => {
    function makeDoctor(overrides = {}) {
        return {
            id: '1',
            name: 'Dr. House',
            tuition: 'MP123',
            userId: 'u1',
            specialties: [],
            procedures: [],
            ...overrides
        };
    }

    function makeDoctorService(overrides = {}) {
        const doctorRepository = {
            getDoctorById: () => Promise.resolve(makeDoctor()),
            addServiceToDoctor: (_doctorId, _serviceId, _type) => Promise.resolve(makeDoctor()),
            removeServiceFromDoctor: (_doctorId, _serviceId, _type) => Promise.resolve(makeDoctor()),
            updateDoctorServices: (_doctorId, _payload) => Promise.resolve(makeDoctor()),
            getDoctorServices: () => Promise.resolve(makeDoctor()),
            ...overrides.doctorRepository
        };
        const specialtyRepository = {
            getSpecialtyById: () => Promise.resolve({ id: 's1', name: 'Cardiologia' }),
            ...overrides.specialtyRepository
        };
        const procedureRepository = {
            getProcedureById: () => Promise.resolve({ id: 'p1', name: 'Electrocardiograma' }),
            ...overrides.procedureRepository
        };
        return new DoctorService({ doctorRepository, specialtyRepository, procedureRepository });
    }

    test('adds a specialty to a doctor successfully', () => {
        const doctorService = makeDoctorService();
        return doctorService.addServiceToDoctor('1', 'specialty', 's1')
            .then(result => {
                expect(result).toBeDefined();
            });
    });

    test('adds a procedure to a doctor successfully', () => {
        const doctorService = makeDoctorService();
        return doctorService.addServiceToDoctor('1', 'procedure', 'p1')
            .then(result => {
                expect(result).toBeDefined();
            });
    });

    test('rejects when doctor does not exist on add', () => {
        const doctorService = makeDoctorService({
            doctorRepository: {
                getDoctorById: () => Promise.resolve(null)
            }
        });
        return expect(
            doctorService.addServiceToDoctor('999', 'specialty', 's1')
        ).rejects.toThrow(DoctorNotFoundError);
    });

    test('rejects when specialty does not exist', () => {
        const doctorService = makeDoctorService({
            specialtyRepository: {
                getSpecialtyById: () => Promise.resolve(null)
            }
        });
        return expect(
            doctorService.addServiceToDoctor('1', 'specialty', 'invalid')
        ).rejects.toThrow(ServiceNotFoundError);
    });

    test('removes a specialty from a doctor successfully', () => {
        const doctorService = makeDoctorService();
        return doctorService.removeServiceFromDoctor('1', 'specialty', 's1')
            .then(result => {
                expect(result).toBeDefined();
            });
    });

    test('rejects when doctor does not exist on remove', () => {
        const doctorService = makeDoctorService({
            doctorRepository: {
                getDoctorById: () => Promise.resolve(null)
            }
        });
        return expect(
            doctorService.removeServiceFromDoctor('999', 'specialty', 's1')
        ).rejects.toThrow(DoctorNotFoundError);
    });

    test('replaces all services of a doctor', () => {
        const doctorService = makeDoctorService();
        return doctorService.updateDoctorServices('1', { specialties: ['s1'], procedures: ['p1'] })
            .then(result => {
                expect(result).toBeDefined();
            });
    });
});