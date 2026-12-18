const { describe, expect, test } = require('@jest/globals');
const { CoverageCalculator } = require('../../src/domain/CoverageCalculator');
const { CoverageLevel } = require('../../src/domain/CoverageLevel');

// Tests unitarios: cobertura total (costo 0), parcial (costo base + flag),
// sin cobertura o sin plan (costo base).
describe('CoverageCalculator', () => {
    test('returns zero patient cost for total procedure coverage', () => {
        const result = CoverageCalculator.calculate({
            plan: { procedures: [{ procedureId: 'proc-1', level: CoverageLevel.FULL }] },
            serviceType: 'procedure',
            serviceId: 'proc-1',
            baseCost: 1500
        });

        expect(result).toEqual({
            level: CoverageLevel.FULL,
            baseCost: 1500,
            patientCost: 0,
            unresolvedPartial: false
        });
    });

    test('keeps base cost and marks partial coverage as unresolved', () => {
        const result = CoverageCalculator.calculate({
            plan: { specialties: [{ specialtyId: 'spec-1', level: CoverageLevel.PARTIAL }] },
            serviceType: 'specialty',
            serviceId: 'spec-1',
            baseCost: 2000
        });

        expect(result).toEqual({
            level: CoverageLevel.PARTIAL,
            baseCost: 2000,
            patientCost: 2000,
            unresolvedPartial: true
        });
    });

    test('charges full base cost when service is not covered or patient has no plan', () => {
        expect(CoverageCalculator.calculate({
            plan: { procedures: [{ procedureId: 'other', level: CoverageLevel.FULL }] },
            serviceType: 'procedure',
            serviceId: 'proc-1',
            baseCost: 1000
        })).toEqual({
            level: CoverageLevel.NONE,
            baseCost: 1000,
            patientCost: 1000,
            unresolvedPartial: false
        });

        expect(CoverageCalculator.calculate({
            plan: null,
            serviceType: 'specialty',
            serviceId: 'spec-1',
            baseCost: 1000
        }).patientCost).toBe(1000);
    });
});
