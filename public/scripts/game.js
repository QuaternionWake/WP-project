"use strict";

class Game {
	constructor() {
		this.rows = new Array();
	}

	clear() {
		this.rows = [];
	}

	randomize() {
		const newRow = [];
		for (let i=0; i<150; i++) {
			newRow.push(Math.random() < 0.5);
		}
		this.rows = [newRow];
	}

	setPatternStr(string) {
		this.rows = [patternFromString(string)];
	}

	nextGeneration() {
		if (this.rows.length === 0) return;
		const previousRow = this.rows[this.rows.length - 1];

		const newRow = [];
		for (let i=0; i<previousRow.length + 2; i++) {
			const result = (previousRow[i-2] ?? false) !== (previousRow[i] ?? false);
			newRow.push(result);
		}

		this.rows.push(newRow);
	}

	draw(canvas, scale) {
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = "#fff";
		const t = ctx.getTransform();
		ctx.clearRect(-t.e / t.a, -t.f / t.d, canvas.width / t.a, canvas.height / t.d);

		this.rows.forEach((row, y) => {
			row.forEach((cell, x) => {
				if (cell) {
					ctx.fillRect((x-y)*scale, y*scale, 1*scale, 1*scale);
				}
			});
		});
	}
}

let panningPlayfield = false;

function panPlayfield(event) {
	if (panningPlayfield && event.buttons == 1) {
		const canvas = document.getElementById("playfield");
		const ctx = canvas.getContext("2d");

		const transform = ctx.getTransform();
		transform.e += event.movementX;
		transform.f += event.movementY;
		ctx.setTransform(transform);

		game.draw(canvas, 5);
	} else {
		panningPlayfield = false;
	}
}

function zoomPlayfield(event) {
	event.preventDefault();
	console.log("asdfas")

	const canvas = document.getElementById("playfield");
	const ctx = canvas.getContext("2d");

	const transform = ctx.getTransform();

	const cursorX = (event.offsetX - transform.e) / transform.a;
	const cursorY = (event.offsetY - transform.f) / transform.d;

	transform.a = Math.max(0.1, Math.min(20, transform.a + event.wheelDeltaY / 1000));
	transform.d = Math.max(0.1, Math.min(20, transform.d + event.wheelDeltaY / 1000));

	transform.e = event.offsetX - cursorX * transform.a;
	transform.f = event.offsetY - cursorY * transform.d;

	ctx.setTransform(transform);

	game.draw(canvas, 5);
}

let game = new Game();
let timeout = null;

let maxRows = 300;
document.addEventListener("DOMContentLoaded", () => {
	game.randomize();
	timeoutFn();
	document.getElementById("max-rows-input").value = maxRows;
});

function timeoutFn() {
	game.nextGeneration();
	game.draw(document.getElementById("playfield"), 5);
	if (game.rows.length < maxRows) {
		timeout = setTimeout(timeoutFn, 20);
	} else {
		timeout = null;
	}
	updateNumRows();
	setPlayButtonState();
}

function saveStartingPosition() {
	// TODO
}

function setStartingPosition() {
	const string = document.getElementById("starting-position-input").value;
	game.setPatternStr(binaryToHex(string));
	game.draw(document.getElementById("playfield"), 5);
	updateNumRows();
}

function stepGame() {
	if (game.rows.length < maxRows) {
		game.nextGeneration();
		game.draw(document.getElementById("playfield"), 5);
		updateNumRows();
	}
}

function playPauseGame() {
	if (timeout === null && game.rows.length < maxRows) {
		timeoutFn();
	} else {
		clearTimeout(timeout);
		timeout = null;
	}
	setPlayButtonState();
}

function clearGame() {
	game.clear();
	game.draw(document.getElementById("playfield"), 5);
	updateNumRows();
}

function randomizeGame() {
	game.randomize();
	game.draw(document.getElementById("playfield"), 5);
	updateNumRows();
}

function setPlayButtonState() {
	const playButton = document.getElementById("play-button");
	if (timeout === null) {
		playButton.innerHTML = "Play";
	} else {
		playButton.innerHTML = "Pause";
	}
}

function updateNumRows() {
	const span = document.getElementById("num-rows-text");
	span.innerHTML = "Rows: " + game.rows.length + " / ";
}

function updateMaxRows(event) {
	const number = Number(event.target.value);
	if (number === number) {
		maxRows = number;
	} else {
		event.target.value = maxRows;
	}
}

function loadGame(element) {
	game = new Game();
	game.setPatternStr(element.parentNode.dataset.string);
	timeoutFn();
}

function patternFromString(string) {
	const list = [];
	for (const char of string) {
		switch (char) {
			case "0": list.push(false, false, false, false); break;
			case "1": list.push( true, false, false, false); break;
			case "2": list.push(false,  true, false, false); break;
			case "3": list.push( true,  true, false, false); break;
			case "4": list.push(false, false,  true, false); break;
			case "5": list.push( true, false,  true, false); break;
			case "6": list.push(false,  true,  true, false); break;
			case "7": list.push( true,  true,  true, false); break;
			case "8": list.push(false, false, false,  true); break;
			case "9": list.push( true, false, false,  true); break;
			case "a": case "A": list.push(false,  true, false, true); break;
			case "b": case "B": list.push( true,  true, false, true); break;
			case "c": case "C": list.push(false, false,  true, true); break;
			case "d": case "D": list.push( true, false,  true, true); break;
			case "e": case "E": list.push(false,  true,  true, true); break;
			case "f": case "F": list.push( true,  true,  true, true); break;
		}
	}
	return list;
}

function binaryToHex(string) {
	const chars = [];
	for (let i=0; i<string.length; i+=4) {
		chars.push(binaryToHex4(string.slice(i)));
	}
	return chars.join("");
}

function binaryToHex4(string) {
	switch (string.slice(0, 4)) {
		case "0000": case "000": case "00": case "0": case "": return "0";
		case "1000": case "100": case "10": case "1": return "1";
		case "0100": case "010": case "01": return "2";
		case "1100": case "110": case "11": return "3";
		case "0010": case "001": return "4";
		case "1010": case "101": return "5";
		case "0110": case "011": return "6";
		case "1110": case "111": return "7";
		case "0001": return "8";
		case "1001": return "9";
		case "0101": return "a";
		case "1101": return "b";
		case "0011": return "c";
		case "1011": return "d";
		case "0111": return "e";
		case "1111": return "f";
	}
}
