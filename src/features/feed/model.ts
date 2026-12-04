export type Reply = { id: string; text: string };
export type Post = {
	id: string;
	author: string;
	text: string;
	topic: string;
	likes: number;
	liked: boolean;
	saved: boolean;
	replies: Reply[];
	art?: boolean;
};
export const me = "Robin Vale";
export const key = "aurora.journal.v1";
export const topics = ["Design", "Outdoors", "Everyday"];
export function makePost(text: string, topic: string, author = me): Post {
	return {
		id: crypto.randomUUID(),
		author,
		text: text.trim(),
		topic,
		likes: 0,
		liked: false,
		saved: false,
		replies: [],
	};
}
export function seed(): Post[] {
	return [
		{
			...makePost(
				"I studied the layers of a hillside on my walk home and turned them into this little print. Three inks, one sun, and a lot of tracing paper.",
				"Design",
				"Mira Sol",
			),
			art: true,
			likes: 12,
		},
		{
			...makePost(
				"The path along the inlet is finally dry. If you go early, you can hear the reeds moving before the boats arrive.",
				"Outdoors",
				"Ellis Reed",
			),
			likes: 8,
		},
		{
			...makePost(
				"A small ritual worth keeping: one page in the sketchbook before opening my phone. What does your morning look like?",
				"Everyday",
				"June Park",
			),
			likes: 5,
		},
	];
}
export function decode(raw: string): Post[] {
	const list: unknown = JSON.parse(raw);
	if (
		!Array.isArray(list) ||
		!list.every(
			(p) =>
				p &&
				["id", "author", "text", "topic"].every(
					(k) => typeof p[k] === "string",
				) &&
				Number.isSafeInteger(p.likes) &&
				p.likes >= 0 &&
				typeof p.saved === "boolean" &&
				typeof p.liked === "boolean" &&
				Array.isArray(p.replies) &&
				p.replies.every(
					(r: Reply) =>
						r && typeof r.id === "string" && typeof r.text === "string",
				),
		) ||
		new Set(list.map((p) => p.id)).size !== list.length
	)
		throw Error("Invalid journal");
	return list;
}
export function matches(p: Post, view: string, query: string, topic: string) {
	return (
		(view !== "Bookmarks" || p.saved) &&
		(view !== "My posts" || p.author === me) &&
		(!topic || p.topic === topic) &&
		[p.author, p.text, p.topic].some((s) =>
			s.toLowerCase().includes(query.trim().toLowerCase()),
		)
	);
}
