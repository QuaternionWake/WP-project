const express = require("express");
const voteController = require("./controller-vote.js");
const { verifyToken } = require("./token.js");

const router = express.Router();

router.post("/vote", verifyToken, voteController.vote);
router.delete("/unvote", verifyToken, voteController.unvote);

module.exports = router;
