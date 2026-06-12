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
		event.target.classList.add("voted");
		const voteCount = Number(card.dataset[vote + "votes"]);
		card.dataset[vote + "votes"] = voteCount + 1;
	}

	setCardStateAll(card.dataset.id, unvoting ? null : vote, card.dataset.upvotes, card.dataset.downvotes);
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
		setCardStateAll(vote.pattern_id, vote.up ? "up" : "down");
		const cards = document.querySelectorAll(`[data-id="${vote.pattern_id}"]`);
		for (const card of cards) {
			const voteButton = card.querySelector(`[title=${vote.up ? "Upvote" :"Downvote"}]`);
			voteButton.classList.add("voted");
		}
	}
}

function setCardStateAll(patternId, vote, upvotes, downvotes) {
	const cards = document.querySelectorAll(`[data-id="${patternId}"]`);
	for (const card of cards) {
		if (vote !== undefined) {
			const upvoteButton = card.querySelector("[title='Upvote']");
			upvoteButton.classList.remove("voted");
			const downvoteButton = card.querySelector("[title='Downvote']");
			downvoteButton.classList.remove("voted");

			switch (vote) {
				case "up":   upvoteButton.classList.add("voted");   break;
				case "down": downvoteButton.classList.add("voted"); break;
				default:;
			}
		}

		if (upvotes !== undefined) card.dataset.upvotes = upvotes;
		if (downvotes !== undefined) card.dataset.downvotes = downvotes;

		setCardVotes(card);
	}
}

function setCardVotesAll(patternId) {
	const cards = document.querySelectorAll(`[data-id="${patternId}"]`);
	for (const card of cards) {
		setCardVotes(card);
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

function favourite(event) {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const card = event.target.parentNode.parentNode;
	const unfavouriting = event.target.classList.contains("favourited");

	const patternId = card.dataset.id;
	if (unfavouriting) {
		fetch("/favourite/", {
			method: "DELETE",
			headers: {
				"Content-Type": "application/json",
				"Authorization": "Bearer " + token
			},
			body: JSON.stringify({ patternId }),
		});
	} else {
		fetch("/favourite/", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"Authorization": "Bearer " + token
			},
			body: JSON.stringify({ patternId }),
		});
	}
	setFavouritesAll(patternId, !unfavouriting);
}

async function getUserFavourites() {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	await patternPromise;
	const res = await fetch("/favourite/", { headers: { "Authorization": "Bearer " + token } });
	const favourites = await res.json();
	for (const favourite of favourites) {
		setFavouritesAll(favourite.pattern_id, true);
	}
}

function setFavouritesAll(patternId, favourite) {
	const buttons = document.querySelectorAll(`[data-id="${patternId}"] .favourite-button`);
	for (const button of buttons) {
		if (favourite) {
			button.classList.add("favourited");
		} else {
			button.classList.remove("favourited");
		}
	}
}

async function getUserFavouritePatterns() {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const patterns = await fetch(`/pattern/?userId=${userId}&favourites=true`);

	const patternSidebar = document.getElementById("pattern-sidebar");
	for (const pat of await patterns.json()) {
		const template = document.getElementById("pattern-card-template");
		const clone = document.importNode(template.content, true);
		clone.childNodes[1].setAttribute("data-id", pat.id);
		clone.childNodes[1].setAttribute("data-string", pat.string);
		const patternName = clone.querySelector(".pattern-name");
		patternName.innerHTML = pat.name;
		patternName.title = patternName.innerHTML;
		const patternAuthor = clone.querySelector(".pattern-author");
		patternAuthor.innerHTML += pat.user.name;
		patternAuthor.title = patternAuthor.innerHTML;
		clone.childNodes[1].setAttribute("data-upvotes", pat.votes.up);
		clone.childNodes[1].setAttribute("data-downvotes", pat.votes.down);
		setCardVotes(clone.childNodes[1]);
		{
			const canvas = clone.querySelector(".pattern-preview");
			const game = new Game();
			game.setPatternStr(pat.string);
			for (let i=0; i<40; i++) {
				game.nextGeneration();
			}
			game.draw(canvas, 2);
		}
		patternSidebar.appendChild(clone);
	}
}

async function getUserPatterns() {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const patterns = await fetch(`/pattern/?userId=${userId}`);

	const userPatterns = document.getElementById("user-patterns");
	for (const pat of await patterns.json()) {
		const template = document.getElementById("pattern-card-template");
		const clone = document.importNode(template.content, true);
		clone.childNodes[1].setAttribute("data-id", pat.id);
		clone.childNodes[1].setAttribute("data-string", pat.string);
		const patternName = clone.querySelector(".pattern-name");
		patternName.innerHTML = pat.name;
		patternName.title = patternName.innerHTML;
		const patternAuthor = clone.querySelector(".pattern-author");
		patternAuthor.innerHTML += pat.user.name;
		patternAuthor.title = patternAuthor.innerHTML;
		clone.childNodes[1].setAttribute("data-upvotes", pat.votes.up);
		clone.childNodes[1].setAttribute("data-downvotes", pat.votes.down);
		setCardVotes(clone.childNodes[1]);
		{
			const canvas = clone.querySelector(".pattern-preview");
			const game = new Game();
			game.setPatternStr(pat.string);
			for (let i=0; i<40; i++) {
				game.nextGeneration();
			}
			game.draw(canvas, 2);
		}
		const trash = document.createElement("span");
		trash.innerHTML = "🗑";
		trash.classList = "button"
		trash.onclick = deletePattern;
		const gap = clone.querySelector(".max-gap");
		gap.insertAdjacentElement("beforebegin", trash);
		userPatterns.appendChild(clone);
	}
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

function deletePattern(event) {
	if (!token) {
		// TODO: handle not being logged in
		return;
	}

	const card = event.target.parentNode.parentNode;

	const patternId = card.dataset.id;
	fetch("/pattern/", {
		method: "DELETE",
		headers: {
			"Content-Type": "application/json",
			"Authorization": "Bearer " + token,
		},
		body: JSON.stringify({ id: patternId }),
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
