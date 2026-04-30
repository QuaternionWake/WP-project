const express = require("express");
const path = require("path");
const fs = require("fs");

const PORT = process.env.PORT || 3000;
const app = express();

// app.set("view engine", "ejs");

app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
	res.send("ERROR: index.html not found");
});

app.listen(PORT, () => {
	console.log(`Server started on ${PORT}`);
})
