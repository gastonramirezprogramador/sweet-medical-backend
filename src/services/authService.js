const UserRepository = require('../repositories/userRepository');
const { UserNotFoundByUsernameError, UserNotFoundError, UserInvalidLoginError } = require('../errors/userErrors');
const { AuthResetTokenInvalidError } = require('../errors/authErrors');
const Crypt = require('../domain/shared/Crypt');
const Token = require('../domain/shared/Token');
const EmailService = require('./emailService');
const { FRONTEND_URL, RESET_PASSWORD_EXPIRES_MS } = require('../config');

class AuthService {
	constructor({
		userRepository = UserRepository.instance(),
		emailService = EmailService.instance()
	} = {}) {
		this.userRepository = userRepository;
		this.emailService = emailService;
	}

	login(payload) {
		return this.userRepository.getUserByUsername(payload.username)
			.then(user => {
				if (!user) {
					throw new UserNotFoundByUsernameError(payload.username);
				}

				return Crypt.verify(payload.password, user.password)
					.then(isValid => {
						if (!isValid) {
							throw new UserInvalidLoginError('Credenciales incorrectas');
						}

						return {
							accessToken: Token.generateAccessToken(user),
							refreshToken: Token.generateRefreshToken(user)
						};
					});
			});
	}

	refresh(refreshToken) {
		return Token.verifyRefreshToken(refreshToken)
			.then((decodedToken) => {
				return this.userRepository.getUserById(decodedToken.id)
					.then((user) => {
						if (!user) {
							throw new UserNotFoundError(decodedToken.id);
						}

						return {
							accessToken: Token.generateAccessToken(user),
							refreshToken: Token.generateRefreshToken(user)
						};
					})
			})
	}

	forgotPassword(email) {
		return this.userRepository.getUserByEmail(email)
			.then(user => {
				if (!user) {
					return;
				}

				const token = Crypt.generateToken();
				const expires = new Date(Date.now() + RESET_PASSWORD_EXPIRES_MS);

				return this.userRepository.setResetToken(user.id, token, expires)
					.then(() => {
						const resetUrl = `${FRONTEND_URL}/reset-password?token=${token}`;
						return this.emailService.sendPasswordReset(email, resetUrl, user.username);
					});
			});
	}

	resetPassword(token, newPassword) {
		return this.userRepository.getUserByResetToken(token)
			.then(user => {
				if (!user) {
					throw new AuthResetTokenInvalidError();
				}

				return Crypt.hash(newPassword)
					.then(hashedPassword => this.userRepository.clearResetToken(user.id, hashedPassword));
			});
	}

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = AuthService;