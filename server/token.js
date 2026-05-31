const jwt = require("jsonwebtoken");

const KEY = "supersecretkeythatnoonewilleverguess";

exports.verifyToken = (req, res, next) => {
	const token = req.headers["authorization"]?.split(" ")[1];

	if (!token) {
		return res.status(401).json({ message: "No token provided" });
	}

	try {
		const decoded = jwt.verify(token, KEY);
		req.userId = decoded.userId;
		next();
	} catch {
		return res.status(401).json({ message: "Invalid or expired token" });
	}
}

exports.generateToken = userId => {
	return jwt.sign({ userId }, KEY, { expiresIn: "24h" });
}
