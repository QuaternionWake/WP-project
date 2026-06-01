const Pattern = require("./model-pattern.js");
const User = require("./model-user.js");

exports.createPattern = async (req, res) => {
	try {
		const { name, string } = req.body;
		const userId = req.userId;

		await Pattern.create({ user_id: userId, name, string });
		res.status(201).json({ message: "Pattern created" });
	} catch (err) {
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
		return res.status(500).json({ error: err.message });
	}
}

exports.getPatterns = async (req, res) => {
	try {
		const params = req.query;

		let patterns;
		if (params.userId) {
			patterns = await Pattern.findAll({
				where: { user_id: params.userId },
				include: [{
					model: User,
					attributes: ["name"],
				}],
			});
		} else {
			patterns = await Pattern.findAll({
				include: [{
					model: User,
					attributes: ["name"],
				}],
			});
		}

		res.json(patterns);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}
