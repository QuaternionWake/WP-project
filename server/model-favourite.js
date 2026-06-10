const { DataTypes } = require("sequelize");
const User = require("./model-user.js");
const Pattern = require("./model-pattern.js");
const db = require("./db.js");

const Favourite = db.define("Favourite", {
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
});

module.exports = Favourite;
