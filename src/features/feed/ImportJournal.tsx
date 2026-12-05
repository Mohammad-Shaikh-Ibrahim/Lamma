import { useRef, useState } from "react";
import { type Post } from "./model";
import { maxBytes, mergeJournal, parseExport } from "./transfer";
export function ImportJournal({
	posts,
	apply,
}: {
	posts: Post[];
	apply: (rows: Post[]) => boolean;
}) {
	const [rows, setRows] = useState<Post[] | null>(null),
		[status, setStatus] = useState("");
	const generation = useRef(0);
	return (
		<section>
			<label>
				Import journal JSON
				<input
					type="file"
					accept=".json,application/json"
					onChange={async (e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						const n = ++generation.current;
						setRows(null);
						setStatus("");
						if (!file) return;
						try {
							if (file.size > maxBytes)
								throw Error("File exceeds the 4 MiB limit.");
							const incoming = parseExport(await file.text());
							for (const post of incoming) {
								if (!post.photo) continue;
								const bytes = Uint8Array.from(
									atob(post.photo.src.split(",")[1]),
									(c) => c.charCodeAt(0),
								);
								const bitmap = await createImageBitmap(
									new Blob([bytes], { type: "image/jpeg" }),
								);
								const valid = bitmap.width <= 960 && bitmap.height <= 960;
								bitmap.close();
								if (!valid)
									throw Error("Photo dimensions exceed the journal limit.");
							}
							if (n !== generation.current) return;
							const plan = mergeJournal(posts, incoming);
							setRows(incoming);
							setStatus(
								plan.added.length +
									" new posts, " +
									plan.added.filter((p) => p.photo).length +
									" photos, " +
									plan.added.reduce((a, p) => a + p.replies.length, 0) +
									" comments. " +
									plan.skipped +
									" conflicting or existing posts skipped.",
							);
						} catch (err) {
							if (n === generation.current)
								setStatus(
									err instanceof SyntaxError
										? "Invalid JSON."
										: err instanceof Error
											? err.message
											: "Cannot read file.",
								);
						}
					}}
				/>
			</label>
			<small>
				Merge missing posts and their comments, media and poll state. Existing
				posts take priority. Profiles, follows, settings and drafts are
				excluded.
			</small>
			<p role="status">{status}</p>
			{rows && (
				<>
					<button
						type="button"
						onClick={() => {
							if (apply(rows)) {
								setRows(null);
								setStatus("Merge complete.");
							} else
								setStatus("Merge failed. Your existing journal is intact.");
						}}
					>
						Confirm merge
					</button>
					<button
						type="button"
						onClick={() => {
							setRows(null);
							setStatus("Import canceled.");
						}}
					>
						Cancel import
					</button>
				</>
			)}
		</section>
	);
}
