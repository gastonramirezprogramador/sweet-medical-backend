const fs = require('fs');
const path = require('path');
const { Resend } = require('resend');
const { RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_TO_EMAIL, RESET_PASSWORD_EXPIRES_MS } = require('../config');

class EmailService {
    constructor(resend = null) {
        this._resend = resend;
    }

    get resend() {
        if (!this._resend) {
            this._resend = new Resend(RESEND_API_KEY);
        }

        return this._resend;
    }

    sendPasswordReset(email, resetUrl, userName) {
        const expirationMinutes = Math.round(RESET_PASSWORD_EXPIRES_MS / 60000);

        const template = fs.readFileSync(
            path.join(__dirname, '../templates/passwordReset.html'),
            'utf-8'
        );

        const html = template
            .replace(/\{\{resetUrl\}\}/g, resetUrl)
            .replace(/\{\{userName\}\}/g, userName)
            .replace(/\{\{expirationMinutes\}\}/g, expirationMinutes);

        return this.resend.emails.send({
            from: RESEND_FROM_EMAIL,
            to: RESEND_TO_EMAIL || email,
            subject: 'Recuperá tu contraseña · Sweet Medical',
            html
        });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

module.exports = EmailService;
