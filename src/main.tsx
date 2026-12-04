import { AttachmentComposer } from "./features/feed/Attachments";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { PanelsTopLeft, Bookmark, PenLine, Search } from "lucide-react";
import { Entry } from "./features/feed/Entry";
import {
	decode,
	key,
	matches,
	makePost,
	me,
	seed,
	topics,
	type Post,
} from "./features/feed/model";
import { Editor } from "./shared/Editor";
import "./style.css";
function load() {
	try {
		const raw = localStorage.getItem(key);
		return { posts: raw === null ? seed() : decode(raw), error: "" };
	} catch {
		return {
			posts: [] as Post[],
			error:
				"Your saved journal could not be read. It has been preserved. Changes are disabled.",
		};
	}
}
function App() {
	const [state, setState] = useState(load),
		[view, setView] = useState("Journal"),
		[query, setQuery] = useState(""),
		[topic, setTopic] = useState(""),
		[draftTopic, setDraftTopic] = useState(topics[0]),
		[message, setMessage] = useState("");
	const [order, setOrder] = useState("Feed order");
	useEffect(() => {
		function reveal() {
			if (
				/^#entry-(folded-hills|inlet-path|morning-pages)$/.test(location.hash)
			) {
				setView("Journal");
				setTopic("");
				setQuery("");
				requestAnimationFrame(() =>
					document.getElementById(location.hash.slice(1))?.focus(),
				);
			}
		}
		reveal();
		window.addEventListener("hashchange", reveal);
		return () => window.removeEventListener("hashchange", reveal);
	}, []);
	const posts = state.posts,
		visible = posts.filter((p) => matches(p, view, query, topic));
	if (order === "Most liked")
		visible.sort(
			(a, b) => b.likes + Number(b.liked) - a.likes - Number(a.liked),
		);
	function commit(fn: (p: Post[]) => Post[], status: string) {
		try {
			const raw = localStorage.getItem(key);
			const next = fn(raw === null ? posts : decode(raw));
			localStorage.setItem(key, JSON.stringify(next));
			setState({ posts: next, error: "" });
			setMessage(status);
			return true;
		} catch {
			setMessage(
				"Changes could not be saved. Check browser storage before continuing.",
			);
			return false;
		}
	}
	function navigate(next: string) {
		setView(next);
		setTopic("");
		setQuery("");
	}
	return (
		<>
			<main>
				<aside className="rail">
					<a href={import.meta.env.BASE_URL} className="brand">
						<img src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
						Lamma
					</a>
					<nav aria-label="Feed views">
						{(["Journal", "Bookmarks", "My posts"] as const).map((v, i) => {
							const Icon = [PanelsTopLeft, Bookmark, PenLine][i];
							return (
								<button
									type="button"
									key={v}
									aria-pressed={v === view}
									onClick={() => navigate(v)}
								>
									<Icon />
									{v === "Journal"
										? "Community feed"
										: v === "Bookmarks"
											? "Saved"
											: v}
								</button>
							);
						})}
					</nav>
					<div className="profile">
						<strong>{me}</strong>
						<small>Fictional profile · Local demo</small>
					</div>
				</aside>
				<div className="topbar">
					<strong>
						Lamma <i lang="ar">لَمّة</i>
					</strong>
					<label className="search">
						<Search />
						<input
							aria-label="Search entries"
							placeholder="Search entries"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
						/>
					</label>
				</div>
				<aside className="discover">
					<h2>Topics</h2>
					<div className="topics">
						{["", ...topics].map((t) => (
							<button
								key={t}
								type="button"
								aria-pressed={topic === t}
								onClick={() => setTopic(t)}
							>
								{t || "All topics"}{" "}
								<b>{posts.filter((p) => matches(p, view, query, t)).length}</b>
							</button>
						))}
					</div>
				</aside>
				<div className="feed">
					<header className="intro">
						<h1>{view === "Journal" ? "Community feed" : view}</h1>
						<p>
							{view === "Journal"
								? "A gathering for sketches, small discoveries and everyday stories."
								: view === "Bookmarks"
									? "The entries you’ve saved."
									: "Your contributions to the journal."}
						</p>
					</header>
					{state.error && <p role="alert">{state.error}</p>}
					<fieldset disabled={!!state.error}>
						<legend className="sr">Journal controls</legend>
						{view === "Journal" && (
							<div className="composer">
								<span className="self-avatar" aria-hidden="true">
									RV
								</span>
								<Editor
									draftKey="aurora.draft.v1"
									label="Share a field note"
									action="Publish"
									topics={
										<select
											aria-label="Post topic"
											value={draftTopic}
											onChange={(e) => setDraftTopic(e.target.value)}
										>
											{topics.map((t) => (
												<option key={t}>{t}</option>
											))}
										</select>
									}
									onSave={(text) => {
										const p = makePost(text, draftTopic);
										if (!commit((items) => [p, ...items], "Post published."))
											return false;
										navigate("Journal");
									}}
								/>
								<AttachmentComposer
									publish={(text, attachment) => {
										const post = {
											...makePost(text, draftTopic),
											...attachment,
										};
										try {
											const raw = localStorage.getItem(key);
											if (
												post.photo &&
												(raw ? decode(raw) : posts).filter((p) => p.photo)
													.length >= 12
											) {
												setMessage(
													"Photo storage is full. Remove an older photo post first.",
												);
												return false;
											}
										} catch {
											setMessage("Storage unavailable.");
											return false;
										}
										const ok = commit(
											(items) => [post, ...items],
											"Post published.",
										);
										if (ok) navigate("Journal");
										return !!ok;
									}}
								/>
							</div>
						)}
						<div className="filter">
							<select
								aria-label="Order entries"
								value={order}
								onChange={(e) => setOrder(e.target.value)}
							>
								<option>Feed order</option>
								<option>Most liked</option>
							</select>
						</div>
						<div role="status" className="notice">
							{message}
						</div>
						{visible.map((p) => (
							<Entry
								key={p.id}
								p={p}
								update={(fn) =>
									commit(
										(items) => items.map((x) => (x.id === p.id ? fn(x) : x)),
										"Changes saved.",
									)
								}
								remove={() =>
									commit(
										(items) => items.filter((x) => x.id !== p.id),
										"Post deleted.",
									)
								}
							/>
						))}
						{visible.length === 0 && (
							<article>
								<h2>No entries here yet</h2>
								<button type="button" onClick={() => navigate("Journal")}>
									Show all journal entries
								</button>
							</article>
						)}
					</fieldset>
				</div>
			</main>
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
