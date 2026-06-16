const User = require("./model-user.js");
const { generateToken } = require("./token.js");

exports.register = async (req, res) => {
	try {
		const { username, password } = req.body;
		if (username.length > 32) {
			return res.status(400).json({ error: "Username too long" });
		} else if (username.length < 3) {
			return res.status(400).json({ error: "Username too short" });
		}

		if (password.length > 64) {
			return res.status(400).json({ error: "Password too long" });
		} else if (password.length < 6) {
			return res.status(400).json({ error: "Password too short" });
		}

		const userExists = await User.findOne({ where: { name: username }});
		if (userExists) {
			return res.status(400).json({ error: "Username already exists" });
		}

		const user = await User.create({ name: username, password });
		const token = generateToken(user.id);

		res.status(201).json({ message: "User registered successfully", token, userId: user.id, username: user.name });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
}

exports.login = async (req, res) => {
	try {
		const { username, password } = req.body;
		const user = await User.findOne({ where: { name: username }});
		if (!user) {
			return res.status(401).json({ error: "Username does not exist" });
		}

		const isValid = await user.validatePassword(password);
		if (!isValid) {
			return res.status(401).json({ error: "Invalid username or password" });
		}

		const token = generateToken(user.id);

		res.json({ message: "Login successful", token, userId: user.id, username: user.name });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
}
