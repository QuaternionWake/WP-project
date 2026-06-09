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
	const row = [];
	for (const char of string) {
		if (char === "0") {
			row.push(false);
		} else {
			row.push(true);
		}
	}
	game.clear();
	game.rows[0] = row;
	game.draw(document.getElementById("playfield"), 5);
	updateNumRows();
}

function stepGame() {
	if (game.rows.length < maxRows) {
		game.nextGeneration();
		game.draw(document.getElementById("playfield"), 5);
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

function stringFromPattern(pattern) {
	const chars = [];
	for (let i=0; i<Math.ceil(pattern.length/4)*4; i+= 4) {
		const value = pattern[i] + 2*pattern[i+1] + 4*pattern[i+2] + 8*pattern[i+3];
		switch (value) {
			case 0: chars.push("0");
			case 1: chars.push("1");
			case 2: chars.push("2");
			case 3: chars.push("3");
			case 4: chars.push("4");
			case 5: chars.push("5");
			case 6: chars.push("6");
			case 7: chars.push("7");
			case 8: chars.push("8");
			case 9: chars.push("9");
			case 10: chars.push("a");
			case 11: chars.push("b");
			case 12: chars.push("c");
			case 13: chars.push("d");
			case 14: chars.push("e");
			case 15: chars.push("f");
		}
	}
	return chars.join("");
}
