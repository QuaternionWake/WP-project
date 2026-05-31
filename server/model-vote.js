const { DataTypes } = require("sequelize");
const User = require("./model-user.js");
const Pattern = require("./model-pattern.js");
const db = require("./db.js");

const Vote = db.define("Vote", {
	user_id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		references: {
			model: User,
			key: "id",
		}
	},
	pattern_id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		references: {
			model: Pattern,
			key: "id",
		}
	},
	up: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
	},
});

module.exports = Vote;
