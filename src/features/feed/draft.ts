import { jpeg } from "./transfer.ts";
export type AttachmentDraft = {
	text: string;
	options: string[];
	days: number;
	src: string;
	alt: string;
};
export const emptyDraft = (): AttachmentDraft => ({
	text: "",
	options: ["", ""],
	days: 1,
	src: "",
	alt: "",
});
export const draftKey = (mode: string) => "lamma.attachment.v1." + mode;
export function decodeDraft(raw: string, mode: string): AttachmentDraft {
	if (raw.length > 125000) throw Error("Invalid draft size.");
	const d = JSON.parse(raw);
	if (
		!d ||
		typeof d.text !== "string" ||
		d.text.length > 400 ||
		typeof d.alt !== "string" ||
		d.alt.length > 180 ||
		typeof d.src !== "string" ||
		(d.src && !jpeg(d.src)) ||
		!Array.isArray(d.options) ||
		d.options.length < 2 ||
		d.options.length > 4 ||
		!d.options.every((s: unknown) => typeof s === "string" && s.length <= 60) ||
		![1, 3, 7].includes(d.days) ||
		(mode === "Poll" && (d.src || d.alt))
	)
		throw Error("Invalid attachment draft.");
	return {
		text: d.text,
		options: d.options,
		days: d.days,
		src: d.src,
		alt: d.alt,
	};
}
