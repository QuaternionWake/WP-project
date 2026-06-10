const Vote = require("./model-vote.js");

exports.getUserVotes = async (req, res) => {
	try {
		const userId = req.userId;

		const votes = await Vote.findAll({
			where: { user_id: userId },
			attributes: ["pattern_id", "up"],
		});

		res.json(votes);
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
}

exports.vote = async (req, res) => {
	try {
		const { patternId, vote } = req.body;
		const userId = req.userId;

		let up;
		switch (vote) {
			case "up": up = true; break;
			case "down": up = false; break;
			default: return res.status(400).json({ message: "Invalid vote value" });
		}

		Vote.upsert({ user_id: userId, pattern_id: patternId, up });

		res.json({ message: "Vote cast" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}

exports.unvote = async (req, res) => {
	try {
		const { patternId } = req.body;
		const userId = req.userId;

		await Vote.destroy({ where: { user_id: userId, pattern_id: patternId } });

		res.status(204).json({ message: "Vote removed" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}
