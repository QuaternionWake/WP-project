const express = require("express");
const patternController = require("./controller-pattern.js");
const { verifyToken } = require("./token.js");

const router = express.Router();

router.post("/", verifyToken, patternController.createPattern);
router.delete("/", verifyToken, patternController.deletePattern);
router.get("/", patternController.getPatterns);

module.exports = router;
