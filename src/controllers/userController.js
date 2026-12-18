const { UserUnauthenticatedError } = require('../errors/userErrors');
const UserService = require('../services/userService');

class UserController {
	constructor({
		userService = UserService.instance()
	} = {}) {
		this.userService = userService;
	}

	getUsers(req, res) {
		return this.userService
			.getUsers()
			.then(users => res.status(200).json(this.toUserListDTO(users)))
	}

	getCurrentUser(req, res) {
		if (!req.user) {
            throw new UserUnauthenticatedError();
        }

		return this.userService
			.getCurrentUserProfile(req.user.id)
			.then(profile => res.status(200).json(this.toUserDTO(profile)));
	}

	toUserDTO(user) {
		return {
			id: user.id,
			username: user.username,
			email: user.email,
			roles: user.roles,
			doctorId: user.doctorId,
			patientId: user.patientId,
			createdAt: user.createdAt
		};
	};

	toUserListDTO(users) {
    	return users.map(this.toUserDTO);
	};

	static instance() {
		this._instance ||= new this();

		return this._instance;
	}
}

module.exports = UserController;
