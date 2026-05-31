const Vote = require("./model-vote.js");

exports.vote = async (req, res) => {
	try {
		const { patternId, vote } = req.body;
		const userId = req.userId;

		const previousVote = await Vote.findOne({ user_id: userId, pattern_id: patternId });
		let up;
		switch (vote) {
			case "up": up = true; break;
			case "down": up = false; break;
			default: return res.status(400).json({ message: "Invalid vote value" });
		}

		if (previousVote) {
			previousVote.update({ up })
		} else {
			await Vote.create({ user_id: userId, pattern_id: patternId, up });
		}

		res.json({ message: "Vote cast" });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
}

exports.unvote = async (req, res) => {
	try {
		const { patternId } = req.body;
		const userId = req.userId;

		const vote = await Vote.findOne({ user_id: userId, pattern_id: patternId });
		vote.destroy();

		res.status(204).json({ message: "Vote removed" });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
}
