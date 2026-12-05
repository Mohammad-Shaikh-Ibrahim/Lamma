import { me } from "../feed/model.ts";

export const people = [
	{
		id: "mira-sol",
		name: "Mira Sol",
		initials: "MS",
		bio: "Illustrator collecting small details on long walks.",
		theme: "peach",
	},
	{
		id: "ellis-reed",
		name: "Ellis Reed",
		initials: "ER",
		bio: "Field notes from paths, coastlines, and quiet places.",
		theme: "sage",
	},
	{
		id: "june-park",
		name: "June Park",
		initials: "JP",
		bio: "Sketchbook keeper and collector of everyday rituals.",
		theme: "sand",
	},
	{
		id: "robin-vale",
		name: me,
		initials: "RV",
		bio: "Your fictional profile in this local Lamma demo.",
		theme: "peach",
	},
] as const;

export type Person = (typeof people)[number];
export type PersonId = Person["id"];
export const followKey = "lamma.following.v1";
export const personFor = (author: string) =>
	people.find((person) => person.name === author);
export const readPerson = (hash: string) =>
	people.find((person) => hash === "#person-" + person.id);
export function readFollowing(raw: string | null): PersonId[] {
	if (raw === null) return [];
	const data: unknown = JSON.parse(raw);
	if (!Array.isArray(data)) return [];
	return people
		.filter((person) => person.name !== me && data.includes(person.id))
		.map((person) => person.id);
}
export function followingAuthor(
	author: string,
	ids: readonly PersonId[],
): boolean {
	const person = personFor(author);
	return Boolean(person && person.name !== me && ids.includes(person.id));
}
