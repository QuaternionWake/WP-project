"use strict";

let patternPromise = fetch("/pattern/")
	.then(res => res.json())
	.then(json => {
		const patternSidebar = document.getElementById("pattern-sidebar");
		const patternBrowser = document.getElementById("pattern-browser");
		const template = document.getElementById("pattern-card-template");
		json.forEach(d => {
			const clone = document.importNode(template.content, true);
			clone.childNodes[1].setAttribute("data-id", d.id);
			clone.childNodes[1].setAttribute("data-string", d.string);
			const patternName = clone.querySelector(".pattern-name");
			patternName.innerHTML = d.name;
			patternName.title = patternName.innerHTML;
			const patternAuthor = clone.querySelector(".pattern-author");
			patternAuthor.innerHTML += d.user.name;
			patternAuthor.title = patternAuthor.innerHTML;
			clone.childNodes[1].setAttribute("data-upvotes", d.votes.up);
			clone.childNodes[1].setAttribute("data-downvotes", d.votes.down);
			setCardVotes(clone.childNodes[1]);
			const clone2 = clone.cloneNode(true);
			{
				const canvas = clone.querySelector(".pattern-preview");
				const canvas2 = clone2.querySelector(".pattern-preview");
				const game = new Game();
				game.setPatternStr(d.string);
				for (let i=0; i<40; i++) {
					game.nextGeneration();
				}
				game.draw(canvas, 2);
				game.draw(canvas2, 2);
			}
			patternSidebar.appendChild(clone);
			patternBrowser.appendChild(clone2);
		});
	});

username = window.sessionStorage.getItem("username");
userId = window.sessionStorage.getItem("userId");
token = window.sessionStorage.getItem("token");

if (username && userId && token) {
	onLogin({ username, userId, token });
}
