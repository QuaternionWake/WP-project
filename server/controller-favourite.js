const Favourite = require("./model-favourite.js");

exports.getUserFavourites = async (req, res) => {
	try {
		const userId = req.userId;

		const favourites = await Favourite.findAll({
			where: { user_id: userId },
			attributes: ["pattern_id"],
		});

		res.json(favourites);
	} catch (err) {
		console.log(err);
		return res.status(500).json({ error: err.message });
	}
}

exports.favourite = async (req, res) => {
	try {
		const { patternId } = req.body;
		const userId = req.userId;

		await Favourite.upsert({ user_id: userId, pattern_id: patternId });

		res.json({ message: "Pattern favourited" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}

exports.unfavourite = async (req, res) => {
	try {
		const { patternId } = req.body;
		const userId = req.userId;

		await Favourite.destroy({ where: { user_id: userId, pattern_id: patternId } });

		res.status(204).json({ message: "Pattern unfavourited" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
	}
}
