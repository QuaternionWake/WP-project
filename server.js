const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const fs = require("fs");

const db = require("./server/db.js");
require("./server/associations.js");

const authRoutes = require("./server/routes-auth.js");
const patternRoutes = require("./server/routes-pattern.js");
const voteRoutes = require("./server/routes-vote.js");
const favouriteRoutes = require("./server/routes-favourite.js");

const PORT = process.env.PORT || 3000;
const app = express();

// app.set("view engine", "ejs");

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", authRoutes);
app.use("/pattern", patternRoutes);
app.use("/vote", voteRoutes);
app.use("/favourite", favouriteRoutes);

app.get("/", (req, res) => {
	res.send("ERROR: index.html not found");
});

async function start() {
	try {
		// await db.sync({alter: true});
		await db.sync();

		app.listen(PORT, () => {
			console.log(`Server started on ${PORT}`);
		})
	} catch (err) {
		console.error("Failed to start server: ", err);
	}
}

start();
