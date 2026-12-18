const { PatientValidationError } = require('../errors/patientErrors');

class Patient{
    constructor({
        id,
        userId,
        dni,
        name,
        providerId,
        planId
        //contact
    }) {
        if (!dni) {
            throw new PatientValidationError('El dni es obligatorio');
        }

        if (!name) {
            throw new PatientValidationError('El nombre es obligatorio');
        }

        if (!providerId) {
            throw new PatientValidationError('La obra social es obligatoria');
        }
        if (!planId) {
            throw new PatientValidationError('El plan es obligatorio');
        }

        /*if (!contact) {
            throw new PatientValidationError('El contacto es obligatorio');
        }*/

    this.id = id;
    this.userId = userId;
    this.dni = dni;
    this.name = name;
    this.providerId = providerId;
    this.planId = planId;
    
    }

    toPrimitives() {
        return {
            id: this.id,
            userId: this.userId,
            dni: this.dni,
            name: this.name,
            providerId: this.providerId,
            planId: this.planId,
        };
    }

}

module.exports = { Patient };