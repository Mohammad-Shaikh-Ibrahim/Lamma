import { createRoot } from "react-dom/client";
import { useState } from "react";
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
	const posts = state.posts,
		visible = posts.filter((p) => matches(p, view, query, topic));
	function commit(fn: (p: Post[]) => Post[], status: string) {
		try {
			const raw = localStorage.getItem(key);
			const next = fn(raw === null ? posts : decode(raw));
			localStorage.setItem(key, JSON.stringify(next));
			setState({ posts: next, error: "" });
			setMessage(status);
		} catch {
			setMessage(
				"Changes could not be saved. Check browser storage before continuing.",
			);
		}
	}
	function navigate(next: string) {
		setView(next);
		setTopic("");
		setQuery("");
	}
	return (
		<>
			<header className="mast">
				<a href={import.meta.env.BASE_URL} className="brand">
					<img src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
					Aurora
				</a>
				<span>Community journal</span>
			</header>
			<main>
				<aside>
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
									{v}
								</button>
							);
						})}
					</nav>
					<div className="profile">
						<strong>{me}</strong>
						<small>Fictional profile · Local demo</small>
					</div>
				</aside>
				<div className="feed">
					<header className="intro">
						<h1>{view === "Journal" ? "The journal" : view}</h1>
						<p>
							{view === "Journal"
								? "Field notes on design, the outdoors and everyday life."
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
								<Editor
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
										commit((items) => [p, ...items], "Post published.");
										navigate("Journal");
									}}
								/>
							</div>
						)}
						<div className="filter">
							<label className="search">
								<Search />
								<input
									aria-label="Search entries"
									placeholder="Search entries"
									value={query}
									onChange={(e) => setQuery(e.target.value)}
								/>
							</label>
							<select
								aria-label="Filter topic"
								value={topic}
								onChange={(e) => setTopic(e.target.value)}
							>
								<option value="">All topics</option>
								{topics.map((t) => (
									<option key={t}>{t}</option>
								))}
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
