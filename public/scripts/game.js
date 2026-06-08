"use strict";

class Game {
	constructor() {
		this.rows = new Map();
	}

	setCell(x, y, state) {
		const row = this.rows.getOrInsert(y, new Set());
		if (state) {
			row.add(x);
		} else {
			row.delete(x);
		}
	}

	setPatternStr(string) {
		const arr = patternFromString(string);
		for (let i=0; i<arr.length; i++) {
			this.setCell(i, 0, arr[i]);
		}
	}

	nextGeneration() {
		const toUpdate = new Set();
		this.rows.forEach((row, y) => {
			row.forEach(x => {
				toUpdate.add([x-1, y+1]);
				toUpdate.add([x,   y  ]);
				toUpdate.add([x+1, y+1]);
			})
		})
		toUpdate.forEach(([x, y]) => {
			const aboveRow = this.rows.get(y-1);
			if (aboveRow === undefined) return;
			// XOR
			const result = aboveRow.has(x-1) !== aboveRow.has(x+1);
			this.setCell(x, y, result);
		});
	}

	draw(canvas, scale) {
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = "#fff";
		const t = ctx.getTransform();
		ctx.clearRect(-t.e / t.a, -t.f / t.d, canvas.width / t.a, canvas.height / t.d);

		this.rows.forEach((row, y) => {
			row.forEach(x => {
				ctx.fillRect(x*scale, y*scale, 1*scale, 1*scale);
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

	transform.a = Math.max(0.2, Math.min(20, transform.a + event.wheelDeltaY / 1000));
	transform.d = Math.max(0.2, Math.min(20, transform.d + event.wheelDeltaY / 1000));

	transform.e = event.offsetX - cursorX * transform.a;
	transform.f = event.offsetY - cursorY * transform.d;

	ctx.setTransform(transform);

	game.draw(canvas, 5);
}

let game = new Game();
let timeout;

document.addEventListener("DOMContentLoaded", () => {
	for (let i=0; i<150; i++) {
		if (Math.random() < 0.5) {
			game.setCell(i, 0, true);
		}
	}
	timeoutFn();
});

function timeoutFn() {
	game.nextGeneration();
	game.draw(document.getElementById("playfield"), 5);
	if (game.rows.size < 150) {
		timeout = setTimeout(timeoutFn, 100);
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
