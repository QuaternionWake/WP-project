const express = require("express");
const favouriteController = require("./controller-favourite.js");
const { verifyToken } = require("./token.js");

const router = express.Router();

router.get("/", verifyToken, favouriteController.getUserFavourites);
router.post("/", verifyToken, favouriteController.favourite);
router.delete("/", verifyToken, favouriteController.unfavourite);

module.exports = router;
