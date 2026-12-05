import { CommentTools, PhotoViewer, shelves } from "./Reading";
import { PollCard } from "./Attachments";
import { Bookmark, Heart, MessageCircle } from "lucide-react";
import { useState } from "react";
import { PersonLink } from "../people/People";
import { personFor } from "../people/model";
import { Editor } from "../../shared/Editor";
import { Share, slug } from "./Share";
import { me, type Post } from "./model";
export function Entry({
	p,
	update,
	remove,
}: {
	p: Post;
	update: (fn: (v: Post) => Post) => void;
	remove: () => void;
}) {
	const [mode, setMode] = useState(""),
		[thread, setThread] = useState(false);
	const person = personFor(p.author);
	return (
		<article id={slug(p) ? "entry-" + slug(p) : undefined} tabIndex={-1}>
			<header className="by">
				<span className={"avatar tone" + (p.author.charCodeAt(0) % 3)}>
					{p.author
						.split(" ")
						.map((n) => n[0])
						.join("")}
				</span>
				<div>
					{person ? (
						<PersonLink person={person} />
					) : (
						<strong>{p.author}</strong>
					)}
					<small>{p.topic}</small>
				</div>
				{p.author === me && (
					<div className="tools">
						<button
							type="button"
							aria-label="Pin to my posts"
							aria-pressed={!!p.pinned}
							onClick={() => update((v) => ({ ...v, pinned: !v.pinned }))}
						>
							{p.pinned ? "Pinned" : "Pin"}
						</button>
						<button type="button" onClick={() => setMode("edit")}>
							Edit
						</button>
						<button type="button" onClick={() => setMode("delete")}>
							Delete
						</button>
					</div>
				)}
			</header>
			{mode === "edit" ? (
				<Editor
					label="Edit post"
					initial={p.text}
					action="Save changes"
					onCancel={() => setMode("")}
					onSave={(text) => {
						update((v) => ({ ...v, text }));
						setMode("");
					}}
				/>
			) : (
				<p className="copy">{p.text}</p>
			)}
			{mode === "delete" && (
				<fieldset>
					<legend>Confirm deletion</legend>
					Delete this post and its comments?{" "}
					<button type="button" onClick={() => setMode("")}>
						Keep post
					</button>
					<button type="button" onClick={remove}>
						Confirm delete
					</button>
				</fieldset>
			)}
			{p.photo && (
				<figure>
					<PhotoViewer src={p.photo.src} alt={p.photo.alt} />
				</figure>
			)}
			{p.poll && <PollCard poll={p.poll} update={update} />}
			{p.art && (
				<figure>
					<img
						src={import.meta.env.BASE_URL + "hills.svg"}
						alt="Abstract print of folded blue-green hills beneath a terracotta sun"
					/>
					<figcaption>
						Folded hills <span>Three-colour study · Mira Sol</span>
					</figcaption>
				</figure>
			)}
			<footer>
				<button
					type="button"
					aria-label="Like"
					aria-pressed={p.liked}
					onClick={() => update((v) => ({ ...v, liked: !v.liked }))}
				>
					<Heart fill={p.liked ? "currentColor" : "none"} />
					{p.liked ? "Liked" : "Like"}
					{p.likes + Number(p.liked)}
				</button>
				<button
					type="button"
					aria-label="Comments"
					aria-expanded={thread}
					onClick={() => setThread(!thread)}
				>
					<MessageCircle />
					Comment
					{p.replies.length}
				</button>
				<button
					type="button"
					className="end"
					aria-label="Bookmark"
					aria-pressed={p.saved}
					onClick={() => update((v) => ({ ...v, saved: !v.saved }))}
				>
					<Bookmark fill={p.saved ? "currentColor" : "none"} />
					{p.saved ? "Saved" : "Save"}
				</button>
				<Share post={p} />
			</footer>
			{p.saved && (
				<label className="shelf">
					Collection{" "}
					<select
						aria-label="Collection"
						value={p.collection || shelves[0]}
						onChange={(e) =>
							update((v) => ({ ...v, collection: e.target.value }))
						}
					>
						{shelves.map((k) => (
							<option key={k}>{k}</option>
						))}
					</select>
				</label>
			)}
			{thread && (
				<section className="thread">
					<h3>Comments</h3>
					{p.replies.length === 0 && <p>Start the conversation.</p>}
					{p.replies.map((r) => (
						<CommentTools
							key={r.id}
							reply={r}
							edit={(text) =>
								update((v) => ({
									...v,
									replies: v.replies.map((x) =>
										x.id === r.id ? { ...x, text } : x,
									),
								}))
							}
							remove={() =>
								update((v) => ({
									...v,
									replies: v.replies.filter((x) => x.id !== r.id),
								}))
							}
						/>
					))}
					<Editor
						label="Your comment"
						action="Add comment"
						onSave={(text) => {
							const reply = { id: crypto.randomUUID(), text };
							update((v) => ({ ...v, replies: [...v.replies, reply] }));
						}}
					/>
				</section>
			)}
		</article>
	);
}
