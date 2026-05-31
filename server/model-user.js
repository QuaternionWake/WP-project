const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
const db = require("./db.js");

const User = db.define("User", {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true,
	},
	name: {
		type: DataTypes.STRING,
		unique: true,
		allowNull: false,
	},
	password: {
		type: DataTypes.STRING,
		allowNull: false,
	},
});

User.beforeCreate(async user => {
	user.password = await bcrypt.hash(user.password, 10);
});

User.prototype.validatePassword = async function(password) {
	return await bcrypt.compare(password, this.password);
};

module.exports = User;
