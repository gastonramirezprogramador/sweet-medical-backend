const UserModel = require('../models/userModel');

class UserRepository {
	getUsers() {
		return UserModel.find()
			.then(users => {
				return users.map(user => user.toJSON());
			});
	}

	getUserById(id) {
		return UserModel.findById(id)
			.then(user => {
				return user ? user.toJSON() : null;
			});
	}

	getUserByUsername(username){
		return UserModel.findOne({ username: username })
			.then(user => {
				return user ? user.toJSON() : null;
			});
	}

	createUser(payload) {
		const newUser = new UserModel(payload);
		return newUser.save()
			.then(user => {
				return user ? user.toJSON() : null;
			});
	}

	updateUser(id, payload) {
		return UserModel.findByIdAndUpdate(id, payload, { returnDocument: 'after' })
			.then(user => {
				return user ? user.toJSON() : null;
			});
	}

	deleteUser(id) {
		return UserModel.findByIdAndDelete(id)
			.then(user => {
				return user ? user.toJSON() : null;
			});
	}

	getUserByEmail(email) {
		return UserModel.findOne({ email })
			.then(user => user ? user.toJSON() : null);
	}

	getUserByResetToken(token) {
		return UserModel.findOne({
			resetPasswordToken: token,
			resetPasswordExpires: { $gt: Date.now() }
		}).then(user => user ? user.toJSON() : null);
	}

	setResetToken(id, token, expires) {
		return UserModel.findByIdAndUpdate(
			id,
			{ resetPasswordToken: token, resetPasswordExpires: expires },
			{ returnDocument: 'after' }
		).then(user => user ? user.toJSON() : null);
	}

	clearResetToken(id, newPassword) {
		return UserModel.findByIdAndUpdate(
			id,
			{ password: newPassword, resetPasswordToken: null, resetPasswordExpires: null },
			{ returnDocument: 'after' }
		).then(user => user ? user.toJSON() : null);
	}

	static instance() {
		this._instance ||= new this();
		return this._instance;
	}
}

module.exports = UserRepository;