const sequelize = require("./db.js");
const Pattern = require("./model-pattern.js");
const User = require("./model-user.js");
const Vote = require("./model-vote.js");
const Favourite = require("./model-favourite.js");

exports.createPattern = async (req, res) => {
	try {
		const { name, string } = req.body;
		const userId = req.userId;

		if (name.length > 64) {
			return res.status(400).json({ error: "Pattern name too long" });
		} else if (name.length < 3) {
			return res.status(400).json({ error: "Pattern name too short" });
		}

		if (string.length === 0) {
			return res.status(400).json({ error: "Pattern string is empty" });
		} else if (string.length > 128) {
			return res.status(400).json({ error: "Pattern string too long" });
		}

		await Pattern.create({ user_id: userId, name, string });
		res.status(201).json({ message: "Pattern created" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}

exports.deletePattern = async (req, res) => {
	try {
		const { id } = req.body;
		const userId = req.userId;

		const pattern = await Pattern.findOne({ where: { id }});
		if (pattern.user_id !== userId) {
			return res.status(403).json({ message: "Can't delete pattern not owned by you" });
		}
		pattern.destroy();
		res.status(204).json({ message: "Pattern deleted" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}

exports.getPatterns = async (req, res) => {
	try {
		const params = req.query;

		let where = {};
		if (!params.favourites && params.userId) {
			where = { user_id: params.userId };
		}

		let include = [{
			model: User,
			attributes: ["id", "name"],
		}, {
			model: Vote,
		}];
		if (params.favourites) {
			include.push({
				model: Favourite,
				where: {
					user_id: params.userId,
				},
				attributes: [],
				required: true,
			})
		}

		let patterns = await Pattern.findAll({ where, include });

		patterns = patterns.map(pat => ({
			id: pat.id,
			name: pat.name,
			string: pat.string,
			user: pat.User,
			votes: {
				up: pat.Votes.filter(v => v.up).length,
				down: pat.Votes.filter(v => !v.up).length,
			}
		}));

		res.json(patterns);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}
