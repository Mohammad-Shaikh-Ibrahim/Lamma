import { ImportJournal } from "./ImportJournal";
import { useRef, useState } from "react";
import { Editor } from "../../shared/Editor";
import { me, topics, type Post, type Reply } from "./model";
export const shelves = ["Read later", "Ideas", "Reference"];
export function Settings({
	apply,
	muted,
	change,
	compact,
	density,
	posts,
}: {
	apply: (rows: Post[]) => boolean;
	muted: string[];
	change: (t: string) => void;
	compact: boolean;
	density: () => void;
	posts: Post[];
}) {
	function download() {
		const url = URL.createObjectURL(
			new Blob(
				[
					JSON.stringify(
						{ format: "lamma-journal-export", version: 1, posts },
						null,
						2,
					),
				],
				{ type: "application/json" },
			),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = "lamma-journal.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	return (
		<details className="reading">
			<summary>Reading settings</summary>
			<fieldset>
				<legend>Mute in community and following feeds</legend>
				{topics.map((t) => (
					<label key={t}>
						<input
							type="checkbox"
							checked={muted.includes(t)}
							onChange={() => change(t)}
						/>
						{t}
					</label>
				))}
			</fieldset>
			<label>
				<input type="checkbox" checked={compact} onChange={density} />
				Compact spacing
			</label>
			<p>
				{posts.filter((p) => p.author === me).length} posts by you ·{" "}
				{posts.filter((p) => p.saved).length} saved ·{" "}
				{posts.reduce((n, p) => n + p.replies.length, 0)} comments
			</p>
			<button type="button" onClick={download}>
				Download journal JSON
			</button>
			<small>Includes post text, local photos and comments.</small>
			<ImportJournal posts={posts} apply={apply} />
		</details>
	);
}
export function CommentTools({
	reply,
	edit,
	remove,
}: {
	reply: Reply;
	edit: (s: string) => void;
	remove: () => void;
}) {
	const [mode, setMode] = useState("");
	return (
		<div className="comment-row">
			<strong>{me}</strong>
			{mode === "edit" ? (
				<Editor
					label="Edit comment"
					initial={reply.text}
					action="Save comment"
					onCancel={() => setMode("")}
					onSave={(s) => {
						edit(s);
						setMode("");
					}}
				/>
			) : (
				<p>{reply.text}</p>
			)}
			{mode === "delete" ? (
				<>
					<button type="button" onClick={remove}>
						Confirm removal
					</button>
					<button type="button" onClick={() => setMode("")}>
						Keep comment
					</button>
				</>
			) : (
				mode === "" && (
					<>
						<button type="button" onClick={() => setMode("edit")}>
							Edit comment
						</button>
						<button type="button" onClick={() => setMode("delete")}>
							Remove comment
						</button>
					</>
				)
			)}
		</div>
	);
}
export function PhotoViewer({ src, alt }: { src: string; alt: string }) {
	const ref = useRef<HTMLDialogElement>(null);
	return (
		<>
			<button
				className="photo-open"
				type="button"
				aria-label="Enlarge photo"
				onClick={() => ref.current?.showModal()}
			>
				<img src={src} alt={alt} />
			</button>
			<dialog ref={ref}>
				<img src={src} alt={alt + " — enlarged"} />
				<p>{alt}</p>
				<button type="button" onClick={() => ref.current?.close()}>
					Close photo
				</button>
			</dialog>
		</>
	);
}
