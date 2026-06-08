"use strict";

fetch("/pattern/")
	.then(res => res.json())
	.then(json => {
		const patternLibrary = document.getElementById("pattern-library");
		const template = document.getElementById("pattern-card-template");
		json.forEach(d => {
			const clone = document.importNode(template.content, true);
			clone.childNodes[1].setAttribute("data-string", d.string);
			const patternName = clone.querySelector(".pattern-name");
			patternName.innerHTML = d.name;
			patternName.title = patternName.innerHTML;
			const patternAuthor = clone.querySelector(".pattern-author");
			patternAuthor.innerHTML += d.user.name;
			patternAuthor.title = patternAuthor.innerHTML;
			const voteCounts = clone.querySelector(".vote-counts");
			voteCounts.innerHTML = d.votes.up + " / " + d.votes.down;
			voteCounts.title = formatVoteTitle(d.votes.up, d.votes.down);
			{
				const canvas = clone.querySelector(".pattern-preview");
				const game = new Game();
				game.setPatternStr(d.string);
				for (let i=0; i<40; i++) {
					game.nextGeneration();
				}
				game.draw(canvas, 2);
			}
			patternLibrary.appendChild(clone);
		});
	});

function formatVoteTitle(upvotes, downvotes) {
	const upvotes_str = upvotes === 1 ? "1 upvote" : `${upvotes} upvotes`;
	const downvotes_str = downvotes === 1 ? "1 downvote" : `${downvotes} downvotes`;
	return upvotes_str + ", " + downvotes_str;
}
