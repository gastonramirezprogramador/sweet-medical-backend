const { describe, expect, test } = require('@jest/globals');
const AppointmentService = require('../../src/services/appointmentService');
const { AppointmentStatus } = require('../../src/domain/AppointmentStatus');
const { CoverageLevel } = require('../../src/domain/CoverageLevel');
const { DayOfWeek } = require('../../src/domain/DayOfWeek');

// Tests unitarios con repos mock: paginación, cobertura, exclusión de turnos
// ocupados, ordenamiento, filtros y duración del slot.
describe('AppointmentService.searchAppointments', () => {
    const baseQuery = {
        specialtyId: 'specialty-1',
        patientId: 'patient-1',
        locationId: 'location-1',
        from: '2026-05-11T09:00:00.000Z',
        to: '2026-05-11T12:00:00.000Z',
        page: 1,
        limit: 10,
        sort: 'date_asc'
    };

    function buildService({ appointments = [], planLevel = CoverageLevel.FULL } = {}) {
        const doctor = {
            id: 'doctor-1',
            name: 'Dra Test',
            tuition: 'MP-1',
            specialties: ['specialty-1'],
            procedures: ['procedure-1'],
            locations: ['location-1']
        };

        const doctorRepository = {
                getDoctors: jest.fn().mockResolvedValue([doctor])
        };
        const availabilityRepository = {
                getAvailabilities: jest.fn().mockResolvedValue([{
                    id: 'availability-1',
                    doctorId: 'doctor-1',
                    dayOfWeek: DayOfWeek.MONDAY,
                    hourFrom: '09:00',
                    hourTo: '12:00'
                }])
        };
        const appointmentRepository = {
                getAppointments: jest.fn().mockResolvedValue(appointments)
        };
        const procedureRepository = {
                getProcedures: jest.fn().mockResolvedValue([{ id: 'procedure-1', durationMinutes: 60 }]),
                getProcedureById: jest.fn().mockResolvedValue({
                    id: 'procedure-1',
                    name: 'Radiografia',
                    durationMinutes: 60,
                    procedureFee: 3000
                })
        };
        const specialtyRepository = {
                getSpecialtyById: jest.fn().mockResolvedValue({
                    id: 'specialty-1',
                    name: 'Clinica',
                    durationMinutes: 60,
                    consultationFee: 2000
                })
        };
        const patientRepository = {
                getPatientById: jest.fn().mockResolvedValue({ id: 'patient-1', planId: 'plan-1' })
        };
        const planRepository = {
                getPlanById: jest.fn().mockResolvedValue({
                    id: 'plan-1',
                    specialties: [{ specialtyId: 'specialty-1', level: planLevel }],
                    procedures: [{ procedureId: 'procedure-1', level: planLevel }]
                })
        };
        const locationRepository = {
                getLocations: jest.fn().mockResolvedValue([{ id: 'location-1', name: 'Sede Centro', address: 'Calle 1' }])
        };

        const service = new AppointmentService({
            doctorRepository,
            availabilityRepository,
            appointmentRepository,
            procedureRepository,
            specialtyRepository,
            patientRepository,
            planRepository,
            locationRepository
        });

        service.repositories = {
            doctorRepository,
            appointmentRepository,
            procedureRepository
        };

        return service;
    }

    test('returns virtual slots with coverage and pagination metadata', () => {
        return buildService().searchAppointments(baseQuery)
            .then(result => {
                expect(result.pagination).toEqual({ page: 1, limit: 10, total: 3 });
                expect(result.data[0]).toMatchObject({
                    doctorId: 'doctor-1',
                    locationId: 'location-1',
                    location: { id: 'location-1', name: 'Sede Centro', address: 'Calle 1' },
                    startsAt: '2026-05-11T09:00:00.000Z',
                    coverage: {
                        level: CoverageLevel.FULL,
                        baseCost: 2000,
                        patientCost: 0,
                        unresolvedPartial: false
                    }
                });
            });
    });

    test('sorts by cost and paginates virtual results after enrichment', () => {
        return buildService({ planLevel: CoverageLevel.PARTIAL }).searchAppointments({
            ...baseQuery,
            page: 2,
            limit: 1,
            sort: 'cost_desc'
        }).then(result => {
            expect(result.pagination).toEqual({ page: 2, limit: 1, total: 3 });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].coverage).toMatchObject({
                patientCost: 2000,
                unresolvedPartial: true
            });
        });
    });

    test('excludes occupied non-cancelled appointments but ignores cancelled ones', () => {
        return buildService({
            appointments: [
                {
                    doctor: { id: 'doctor-1' },
                    service: { id: 'procedure-1', durationMinutes: 60 },
                    startsAt: '2026-05-11T09:00:00.000Z',
                    status: AppointmentStatus.SCHEDULED
                },
                {
                    doctor: { id: 'doctor-1' },
                    service: { id: 'procedure-1', durationMinutes: 60 },
                    startsAt: '2026-05-11T10:00:00.000Z',
                    status: AppointmentStatus.CANCELLED
                }
            ]
        }).searchAppointments(baseQuery).then(result => {
            expect(result.data.map(slot => slot.startsAt)).toEqual([
                '2026-05-11T10:00:00.000Z',
                '2026-05-11T11:00:00.000Z'
            ]);
        });
    });

    test('excludes a non-cancelled appointment that starts before from and overlaps the first candidate slot', () => {
        return buildService({
            appointments: [{
                doctor: { id: 'doctor-1' },
                service: { id: 'procedure-1', durationMinutes: 60 },
                startsAt: '2026-05-11T08:30:00.000Z',
                status: AppointmentStatus.SCHEDULED
            }]
        }).searchAppointments(baseQuery).then(result => {
            expect(result.data.map(slot => slot.startsAt)).toEqual([
                '2026-05-11T10:00:00.000Z',
                '2026-05-11T11:00:00.000Z'
            ]);
        });
    });

    test('uses Entrega 2 professional, specialty, location and date range filters when searching by specialty', () => {
        const service = buildService();

        return service.searchAppointments({
            ...baseQuery,
            doctorId: 'doctor-1',
            locationId: 'location-1'
        }).then(() => {
            expect(service.repositories.doctorRepository.getDoctors).toHaveBeenCalledWith({
                doctorId: 'doctor-1',
                specialtyId: 'specialty-1',
                procedureId: undefined,
                locationId: 'location-1'
            });
            expect(service.repositories.appointmentRepository.getAppointments).toHaveBeenCalledWith(expect.objectContaining({
                doctorIds: ['doctor-1'],
                from: baseQuery.from,
                to: baseQuery.to,
                excludeStatus: AppointmentStatus.CANCELLED,
                overlapsRange: true,
                maxDurationMinutes: 60
            }));
        });
    });

    test('uses Entrega 2 practice and location filters when searching by procedure', () => {
        const service = buildService({ planLevel: CoverageLevel.NONE });

        return service.searchAppointments({
            ...baseQuery,
            specialtyId: undefined,
            procedureId: 'procedure-1'
        }).then(result => {
            expect(service.repositories.doctorRepository.getDoctors).toHaveBeenCalledWith({
                doctorId: undefined,
                specialtyId: undefined,
                procedureId: 'procedure-1',
                locationId: 'location-1'
            });
            expect(result.data[0].service).toMatchObject({
                type: 'procedure',
                id: 'procedure-1',
                baseCost: 3000
            });
            expect(result.data[0].coverage).toMatchObject({
                level: CoverageLevel.NONE,
                patientCost: 3000,
                unresolvedPartial: false
            });
        });
    });

    test('slot duration is max of specialty and procedure when both are provided', () => {
        const doctor = {
            id: 'doctor-1',
            name: 'Dra Test',
            tuition: 'MP-1',
            specialties: ['specialty-1'],
            procedures: ['procedure-1'],
            locations: ['location-1']
        };

        const specialtyRepository = {
            getSpecialtyById: jest.fn().mockResolvedValue({
                id: 'specialty-1',
                name: 'Clinica',
                durationMinutes: 30,
                consultationFee: 2000
            })
        };
        const procedureRepository = {
            getProcedures: jest.fn().mockResolvedValue([{ id: 'procedure-1', durationMinutes: 60 }]),
            getProcedureById: jest.fn().mockResolvedValue({
                id: 'procedure-1',
                name: 'Radiografia',
                durationMinutes: 60,
                procedureFee: 3000
            })
        };
        const doctorRepository = {
            getDoctors: jest.fn().mockResolvedValue([doctor])
        };
        const availabilityRepository = {
            getAvailabilities: jest.fn().mockResolvedValue([{
                id: 'availability-1',
                doctorId: 'doctor-1',
                dayOfWeek: DayOfWeek.MONDAY,
                hourFrom: '09:00',
                hourTo: '12:00'
            }])
        };
        const appointmentRepository = {
            getAppointments: jest.fn().mockResolvedValue([])
        };
        const patientRepository = {
            getPatientById: jest.fn().mockResolvedValue({ id: 'patient-1', planId: 'plan-1' })
        };
        const planRepository = {
            getPlanById: jest.fn().mockResolvedValue({
                id: 'plan-1',
                specialties: [{ specialtyId: 'specialty-1', level: CoverageLevel.FULL }],
                procedures: [{ procedureId: 'procedure-1', level: CoverageLevel.FULL }]
            })
        };
        const locationRepository = {
            getLocations: jest.fn().mockResolvedValue([{ id: 'location-1', name: 'Sede Centro', address: 'Calle 1' }])
        };

        const service = new AppointmentService({
            doctorRepository,
            availabilityRepository,
            appointmentRepository,
            procedureRepository,
            specialtyRepository,
            patientRepository,
            planRepository,
            locationRepository
        });

        service.repositories = { doctorRepository, appointmentRepository, procedureRepository };

        return service.searchAppointments({
            specialtyId: 'specialty-1',
            procedureId: 'procedure-1',
            patientId: 'patient-1',
            locationId: 'location-1',
            from: '2026-05-11T09:00:00.000Z',
            to: '2026-05-11T12:00:00.000Z',
            page: 1,
            limit: 10,
            sort: 'date_asc'
        }).then(result => {
            expect(specialtyRepository.getSpecialtyById).toHaveBeenCalledWith('specialty-1');
            expect(procedureRepository.getProcedureById).toHaveBeenCalledWith('procedure-1');
            expect(appointmentRepository.getAppointments).toHaveBeenCalledWith(expect.objectContaining({
                maxDurationMinutes: 60
            }));
            expect(result.data[0].service.durationMinutes).toBe(60);
        });
    });
});
