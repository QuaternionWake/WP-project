const db = require("./server/db.js");

const User = require("./server/model-user.js");
const Vote = require("./server/model-vote.js");
const Pattern = require("./server/model-pattern.js");

require("./server/associations.js");

async function seedDb() {
	try {
		await db.sync();

		User.truncate();
		Vote.truncate();
		Pattern.truncate();

		const users = await User.bulkCreate([
			{ name: "user1", password: "1" },
			{ name: "user2", password: "2" },
			{ name: "jDoe", password: "1" },
			{ name: "barfoo", password: "foobar" },
		], { individualHooks: true });

		const patterns = await Pattern.bulkCreate([
			{ user_id: users[0].id, name: "my pattern",             string: "aaaa" },
			{ user_id: users[0].id, name: "my pattern",             string: "6666" },
			{ user_id: users[0].id, name: "waow",                   string: "ffffffffff" },
			{ user_id: users[3].id, name: "randommmm",              string: "f3ba34ccd94a01" },
			{ user_id: users[1].id, name: "pillars",                string: "33333333" },
			{ user_id: users[1].id, name: "pillars",                string: "cccccccc" },
			{ user_id: users[1].id, name: "pillarsforrealthistime", string: "bd6bd6bd6bd6bd6bd6" },
		]);

		await Vote.bulkCreate([
			{ user_id: users[0].id, pattern_id: patterns[0].id, up: true },
			{ user_id: users[1].id, pattern_id: patterns[0].id, up: true },
			{ user_id: users[2].id, pattern_id: patterns[0].id, up: false },
			{ user_id: users[2].id, pattern_id: patterns[2].id, up: true },
			{ user_id: users[0].id, pattern_id: patterns[3].id, up: true },
			{ user_id: users[1].id, pattern_id: patterns[3].id, up: true },
			{ user_id: users[2].id, pattern_id: patterns[3].id, up: true },
			{ user_id: users[3].id, pattern_id: patterns[3].id, up: true },
			{ user_id: users[3].id, pattern_id: patterns[6].id, up: true },
			{ user_id: users[0].id, pattern_id: patterns[4].id, up: true },
			{ user_id: users[0].id, pattern_id: patterns[5].id, up: false },
		]);

		console.log("Database seeded successfully!");
	} catch (err) {
		console.error("Failed to seed the database: ", err);
	}
}

seedDb();
