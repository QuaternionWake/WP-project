const User = require("./model-user.js");
const Vote = require("./model-vote.js");
const Favourite = require("./model-favourite.js");
const Pattern = require("./model-pattern.js");

User.hasMany(Pattern, { foreignKey: "user_id" });
User.hasMany(Vote, { foreignKey: "user_id" });
User.hasMany(Favourite, { foreignKey: "user_id" });

Vote.belongsTo(User, { foreignKey: "user_id" });
Vote.belongsTo(Pattern, { foreignKey: "pattern_id" });

Favourite.belongsTo(User, { foreignKey: "user_id" });
Favourite.belongsTo(Pattern, { foreignKey: "pattern_id" });

Pattern.belongsTo(User, { foreignKey: "user_id" });
Pattern.hasMany(Vote, { foreignKey: "pattern_id" });
Pattern.hasMany(Favourite, { foreignKey: "pattern_id" });

module.exports = { User, Vote, Pattern };
