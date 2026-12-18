const { describe, expect, test } = require('@jest/globals');
const { Patient } = require('../../src/domain/Patient');
const { PatientValidationError } = require('../../src/errors/patientErrors');

describe('Patient Domain', () => {
    const dataPatient = {
        dni: '35042987',
        name: 'John_Frus',
        userId: '69fea90c3104d8b320cb3365',
        providerId: '69fea90c3104d8b320cb3382',
        planId: '69fea90c3104d8b320cb3377'
        };

    const patient = new Patient(dataPatient);

    test('creates a patient instance with valid data', () => {
        
        expect(patient.name).toBe('John_Frus');
        expect(patient.providerId).toBe(dataPatient.providerId);
        expect(patient.dni).toBe(dataPatient.dni);
        expect(patient.userId).toBe(dataPatient.userId);
        expect(patient.planId).toBe(dataPatient.planId);
        
    });

    test('throws error when dni is missing', () => {
        const dataIncomplete = { 
        ...patient,
            dni: ''
        };
        
        expect(() => new Patient(dataIncomplete)).toThrow(PatientValidationError);
    });

    test('throws error when name is missing', () => {
        const dataIncomplete = { 
        ...patient,
        name: ''
        };
        
        expect(() => new Patient(dataIncomplete)).toThrow(PatientValidationError);
    });

    test('throws error when planId is missing', () => {
        const dataIncomplete = { 
        ...patient,
        planId: ''
        };
        
        expect(() => new Patient(dataIncomplete)).toThrow(PatientValidationError);
    });

    test('throws error when providerId is missing', () => {
        const dataIncomplete = { 
        ...patient,
        providerId: '',
        };
        
        expect(() => new Patient(dataIncomplete)).toThrow(PatientValidationError);
    });
});