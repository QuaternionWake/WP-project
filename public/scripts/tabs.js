"use strict";

function switchTab(tabname) {
	for (const tab of document.getElementsByClassName("tab")) {
		tab.style = "display: none";
	}

	for (const tab of document.getElementsByClassName("tab-" + tabname)) {
		tab.style = "";
	}
}
