import { Send } from "lucide-react";
import { useState } from "react";
import { seed, type Post } from "./model";
const slugs = ["folded-hills", "inlet-path", "morning-pages"];
const originals = seed();
export function slug(p: Post) {
	return slugs[
		originals.findIndex((o) => o.author === p.author && o.text === p.text)
	];
}
export function Share({ post }: { post: Post }) {
	const [status, setStatus] = useState(""),
		[manual, setManual] = useState(false);
	const id = slug(post),
		value = id
			? new URL(import.meta.env.BASE_URL + "#entry-" + id, location.origin).href
			: post.text;
	async function share() {
		setManual(false);
		setStatus("");
		if (navigator.share) {
			try {
				await navigator.share(id ? { url: value } : { text: value });
				return;
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
			}
		}
		try {
			await navigator.clipboard.writeText(value);
			setStatus(
				id
					? "Link copied."
					: "Post text copied. This entry lives on this device.",
			);
		} catch {
			setManual(true);
		}
	}
	return (
		<>
			<button type="button" onClick={share}>
				<Send />
				Share
			</button>
			{(manual || status) && (
				<div className="share-result" role="status">
					{status}
					{manual && (
						<label>
							{id
								? "Copy this public entry link"
								: "Local entry · Copy the post text"}
							<textarea
								aria-label="Copy value"
								readOnly
								value={value}
								onFocus={(e) => e.target.select()}
							/>
						</label>
					)}
				</div>
			)}
		</>
	);
}
