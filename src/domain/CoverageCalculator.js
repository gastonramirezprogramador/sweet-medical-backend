const { CoverageLevel } = require('./CoverageLevel');

// Nivel de cobertura y monto a abonar según el plan del paciente.
// TOTAL → patientCost 0 | PARCIAL → baseCost con flag (split real pendiente) |
// NO_CUBIERTA o sin plan → baseCost completo.
class CoverageCalculator {
    static calculate({ plan, serviceType, serviceId, specialtyId, baseCost }) {
        const coverage = CoverageCalculator.findCoverage({ plan, serviceType, serviceId, specialtyId });
        const level = coverage?.level || CoverageLevel.NONE;

        if (level === CoverageLevel.FULL) {
            return { level, baseCost, patientCost: 0, unresolvedPartial: false };
        }

        if (level === CoverageLevel.PARTIAL) {
            return { level, baseCost, patientCost: baseCost, unresolvedPartial: true };
        }

        return { level: CoverageLevel.NONE, baseCost, patientCost: baseCost, unresolvedPartial: false };
    }

    static findCoverage({ plan, serviceType, serviceId, specialtyId }) {
        if (!plan) {
            return null;
        }

        // Para prácticas, busca primero cobertura específica y luego fallback
        // a especialidad (la práctica puede cubrirse por la especialidad asociada).
        if (serviceType === 'procedure') {
            const procedureCoverage = (plan.procedures || []).find(coverage => {
                return CoverageCalculator.sameId(coverage.procedureId, serviceId);
            });

            if (procedureCoverage) {
                return procedureCoverage;
            }
            // Si no hay cobertura específica para la práctica, cae al fallback
            // de especialidades. Esto cubre el caso donde una práctica está
            // cubierta porque pertenece a una especialidad cubierta.
        }

        return (plan.specialties || []).find(coverage => {
            return CoverageCalculator.sameId(coverage.specialtyId, specialtyId || serviceId);
        });
    }

    static sameId(left, right) {
        return left?.toString() === right?.toString();
    }
}

module.exports = { CoverageCalculator };
