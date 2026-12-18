const bcrypt = require('bcrypt');
const crypto = require('crypto');

class Crypt {
    /**
     * Genera un hash seguro para una contraseña.
     * @param {string} password - Texto plano a proteger.
     * @returns {string} Hash generado.
     */
    static hash(password) {
        const saltRounds = process.env.NODE_ENV === 'test' ? 1 : 10;
        return bcrypt.hash(password, saltRounds);
    }

    /**
     * Verifica si una contraseña coincide con un hash guardado.
     * @param {string} password - Texto plano ingresado.
     * @param {string} hashedPassword - Hash de referencia.
     * @returns {boolean} True si la contraseña es válida.
     */
    static verify(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }

    static generateToken(byteLength = 32) {
        return crypto.randomBytes(byteLength).toString('hex');
    }
}

module.exports = Crypt;