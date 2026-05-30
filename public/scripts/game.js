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

	draw() {
		const canvas = document.getElementById("playfield");
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = "#fff";
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		this.rows.forEach((row, y) => {
			row.forEach(x => {
				ctx.fillRect(x*5, y*5, 1*5, 1*5);
			});
		});
	}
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
	game.draw();
	if (game.rows.size < 150) {
		timeout = setTimeout(timeoutFn, 100);
	}
}
