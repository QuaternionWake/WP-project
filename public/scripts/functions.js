"use strict";

function vote(event, vote) {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const card = event.target.parentNode.parentNode;
	const unvoting = event.target.classList.contains("voted");

	const upvoteButton = event.target.parentNode.querySelector("[title='Upvote']");
	if (upvoteButton.classList.contains("voted")) {
		card.dataset.upvotes -= 1;
	}
	upvoteButton.classList.remove("voted");

	const downvoteButton = event.target.parentNode.querySelector("[title='Downvote']");
	if (downvoteButton.classList.contains("voted")) {
		card.dataset.downvotes -= 1;
	}
	downvoteButton.classList.remove("voted");

	const patternId = card.dataset.id;
	if (unvoting) {
		fetch("/vote/unvote", {
			method: "DELETE",
			headers: {
				"Content-Type": "application/json",
				"Authorization": "Bearer " + token
			},
			body: JSON.stringify({ patternId }),
		});
	} else {
		fetch("/vote/vote", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Authorization": "Bearer " + token
			},
			body: JSON.stringify({ patternId, vote }),
		});
		const voteButton = event.target.parentNode.querySelector(`[title=${vote === "up" ? "Upvote" :"Downvote"}]`);
		voteButton.classList.add("voted");
		const voteCount = Number(card.dataset[vote + "votes"]);
		card.dataset[vote + "votes"] = voteCount + 1;
	}

	setCardVotes(card);
}

async function getUserVotes() {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	await patternPromise;
	const res = await fetch("/vote/get", { headers: { "Authorization": "Bearer " + token } });
	const votes = await res.json();
	for (const vote of votes) {
		const card = document.querySelector(`[data-id="${vote.pattern_id}"]`);
		const voteButton = card.querySelector(`[title=${vote.up ? "Upvote" :"Downvote"}]`);
		voteButton.classList.add("voted");
	}
}

function setCardVotes(card) {
	const upvotes = card.dataset.upvotes;
	const downvotes = card.dataset.downvotes;

	const voteCounts = card.querySelector(".vote-counts");

	const upvotes_str = upvotes == 1 ? "1 upvote" : `${upvotes} upvotes`;
	const downvotes_str = downvotes == 1 ? "1 downvote" : `${downvotes} downvotes`;

	voteCounts.innerHTML = upvotes + " / " + downvotes;
	voteCounts.title = upvotes_str + ", " + downvotes_str;
}

function savePattern(event) {
	event.preventDefault();
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const name = new FormData(document.getElementById("save-pattern-form")).get("name");
	const string = binaryToHex(document.getElementById("starting-position-input").value);

	fetch("/pattern/", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Authorization": "Bearer " + token
		},
		body: JSON.stringify({ name, string }),
	});
}

function setupSavePatternCanvas() {
	const string = document.getElementById("starting-position-input").value;
	const canvas = document.getElementById("save-pattern-preview");
	const game = new Game();

	game.setPatternStr(binaryToHex(string));
	for (let i=0; i<40; i++) {
		game.nextGeneration();
	}
	game.draw(canvas, 4);
}
