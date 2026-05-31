const { DataTypes } = require("sequelize");
const User = require("./model-user.js");
const db = require("./db.js");

const Pattern = db.define("Pattern", {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true,
	},
	user_id: {
		type: DataTypes.INTEGER,
		references: {
			model: User,
			key: "id",
		}
	},
	name: {
		type: DataTypes.STRING,
		allowNull: false,
	},
	string: {
		type: DataTypes.STRING,
		allowNull: false,
	},
});

module.exports = Pattern;
