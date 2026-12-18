const AuthService = require('../services/authService');
const { authLoginSchema, authRefreshSchema, forgotPasswordSchema, resetPasswordSchema } = require('../validators/auth');

class AuthController {
	constructor({
		authService = AuthService.instance()
	} = {}) {
		this.authService = authService;
	}

	login(req, res) {
		return authLoginSchema.parseAsync(req.body)
			.then(auth => this.authService.login(auth))
			.then(tokens => {
				res.status(200).json(tokens);
			})
	}

	logout(req, res) {
		return res.status(200).json({ message: 'Logout exitoso' });
	}

	refresh(req, res){
		return authRefreshSchema.parseAsync(req.body)
			.then(payload => this.authService.refresh(payload.refreshToken))
			.then(tokens => {
				res.status(200).json(tokens);
			})
	}

	forgotPassword(req, res) {
		return forgotPasswordSchema.parseAsync(req.body)
			.then(({ email }) => this.authService.forgotPassword(email))
			.then(() => {
				res.status(200).json({ message: 'Si el email está registrado, vas a recibir un enlace para restablecer tu contraseña.' });
			});
	}

	resetPassword(req, res) {
		return resetPasswordSchema.parseAsync(req.body)
			.then(({ token, newPassword }) => this.authService.resetPassword(token, newPassword))
			.then(() => {
				res.status(200).json({ message: 'Contraseña actualizada correctamente.' });
			});
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = AuthController;
