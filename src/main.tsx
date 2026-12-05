import { mergeJournal } from "./features/feed/transfer";
import { Settings, shelves } from "./features/feed/Reading";
import { AttachmentComposer } from "./features/feed/Attachments";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
	PanelsTopLeft,
	Bookmark,
	PenLine,
	Search,
	UsersRound,
} from "lucide-react";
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
import {
	PersonLink,
	PeopleToExplore,
	ProfileCard,
} from "./features/people/People";
import {
	followKey,
	followingAuthor,
	personFor,
	readFollowing,
	readPerson,
	type PersonId,
} from "./features/people/model";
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
function loadFollowing() {
	try {
		return readFollowing(localStorage.getItem(followKey));
	} catch {
		return [];
	}
}
const views = [
	{
		name: "Journal",
		label: "Community feed",
		short: "Feed",
		Icon: PanelsTopLeft,
	},
	{
		name: "Following",
		label: "Following",
		short: "Following",
		Icon: UsersRound,
	},
	{ name: "Bookmarks", label: "Saved", short: "Saved", Icon: Bookmark },
	{ name: "My posts", label: "My posts", short: "My posts", Icon: PenLine },
] as const;
type View = (typeof views)[number]["name"];
function App() {
	const [state, setState] = useState(load),
		[view, setView] = useState<View>("Journal"),
		[query, setQuery] = useState(""),
		[topic, setTopic] = useState(""),
		[draftTopic, setDraftTopic] = useState(topics[0]),
		[message, setMessage] = useState("");
	const [profile, setProfile] = useState(() => readPerson(location.hash));
	const [following, setFollowing] = useState(loadFollowing);
	const [peopleNotice, setPeopleNotice] = useState("");
	const [kind, setKind] = useState("All entries"),
		[shelf, setShelf] = useState("All collections");
	const [prefs, setPrefs] = useState(() => {
		try {
			const p = JSON.parse(localStorage.getItem("lamma.reading.v1") || "{}");
			return {
				muted: topics.filter(
					(t) => Array.isArray(p.muted) && p.muted.includes(t),
				),
				compact: p.compact === true,
			};
		} catch {
			return { muted: [] as string[], compact: false };
		}
	});
	function preferences(next: typeof prefs) {
		try {
			localStorage.setItem("lamma.reading.v1", JSON.stringify(next));
			setPrefs(next);
		} catch {
			setMessage("Unable to save reading settings.");
		}
	}
	const [order, setOrder] = useState("Feed order");
	useEffect(() => {
		function reveal() {
			setKind("All entries");
			setShelf("All collections");
			const next = readPerson(location.hash);
			setProfile(next);
			setPeopleNotice("");
			if (next) {
				setTopic("");
				setQuery("");
				requestAnimationFrame(() =>
					document.getElementById("feed-start")?.focus(),
				);
			}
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
	const posts = state.posts;
	const self = personFor(me);
	function inScope(post: Post, filterTopic: string) {
		if (
			!profile &&
			["Journal", "Following"].includes(view) &&
			prefs.muted.includes(post.topic) &&
			!location.hash.startsWith("#entry-")
		)
			return false;
		if (
			(kind === "Photos" && !post.photo && !post.art) ||
			(kind === "Polls" && !post.poll) ||
			(kind === "Text" && (post.photo || post.poll || post.art))
		)
			return false;
		if (
			!profile &&
			view === "Bookmarks" &&
			shelf !== "All collections" &&
			(post.collection || "Read later") !== shelf
		)
			return false;
		if (profile)
			return (
				post.author === profile.name &&
				matches(post, "Journal", query, filterTopic)
			);
		if (view === "Following" && !followingAuthor(post.author, following))
			return false;
		return matches(post, view, query, filterTopic);
	}
	const visible = posts.filter((p) => inScope(p, topic));
	if (order === "Most liked")
		visible.sort(
			(a, b) => b.likes + Number(b.liked) - a.likes - Number(a.liked),
		);
	if (order === "Most discussed")
		visible.sort((a, b) => b.replies.length - a.replies.length);
	if (profile?.name === me || view === "My posts")
		visible.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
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
	function toggleFollow(id: PersonId) {
		try {
			const current = readFollowing(localStorage.getItem(followKey));
			const next = current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id];
			localStorage.setItem(followKey, JSON.stringify(next));
			setFollowing(next);
			setPeopleNotice(
				current.includes(id)
					? "Unfollowed on this browser."
					: "Added to Following on this browser.",
			);
		} catch {
			setPeopleNotice("The change wasn’t saved. Check browser storage.");
		}
	}
	function navigate(next: View) {
		if (location.hash) {
			location.hash = "";
		}
		setProfile(undefined);
		setPeopleNotice("");
		setView(next);
		setKind("All entries");
		setShelf("All collections");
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
						{views.map(({ name, label, short, Icon }) => (
							<button
								type="button"
								key={name}
								aria-label={label}
								aria-pressed={!profile && name === view}
								onClick={() => navigate(name)}
							>
								<Icon aria-hidden="true" />
								<span className="nav-wide">{label}</span>
								<span className="nav-compact">{short}</span>
							</button>
						))}
					</nav>
					<div className="profile">
						{self && <PersonLink person={self} />}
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
								<b>{posts.filter((p) => inScope(p, t)).length}</b>
							</button>
						))}
					</div>
					<PeopleToExplore following={following} />
				</aside>
				<div
					className={prefs.compact ? "feed compact" : "feed"}
					id="feed-start"
					tabIndex={-1}
				>
					{profile ? (
						<ProfileCard
							person={profile}
							count={
								posts.filter((post) => post.author === profile.name).length
							}
							following={following.includes(profile.id)}
							toggle={() => toggleFollow(profile.id)}
						/>
					) : (
						<header className="intro">
							<p className="eyebrow">THE COMMUNITY JOURNAL</p>
							<h1>
								{view === "Journal"
									? "Community feed"
									: view === "Bookmarks"
										? "Saved entries"
										: view}
							</h1>
							<p>
								{view === "Journal"
									? "A gathering for sketches, small discoveries and everyday stories."
									: view === "Bookmarks"
										? "The entries you’ve saved."
										: view === "Following"
											? "A quieter feed from the people you choose to follow."
											: "Your contributions to the journal."}
							</p>
						</header>
					)}
					{peopleNotice && (
						<p role="status" className="people-notice">
							{peopleNotice}
						</p>
					)}
					{state.error && <p role="alert">{state.error}</p>}
					<fieldset disabled={!!state.error}>
						<legend className="sr">Journal controls</legend>
						{!profile && view === "Journal" && (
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
						<Settings
							apply={(rows) =>
								!!commit(
									(current) => mergeJournal(current, rows).merged,
									"Journal merged.",
								)
							}
							posts={posts}
							muted={prefs.muted}
							change={(t) =>
								preferences({
									...prefs,
									muted: prefs.muted.includes(t)
										? prefs.muted.filter((x) => x !== t)
										: [...prefs.muted, t],
								})
							}
							compact={prefs.compact}
							density={() => preferences({ ...prefs, compact: !prefs.compact })}
						/>
						<div className="filter">
							<select
								aria-label="Entry type"
								value={kind}
								onChange={(e) => setKind(e.target.value)}
							>
								{["All entries", "Photos", "Polls", "Text"].map((k) => (
									<option key={k}>{k}</option>
								))}
							</select>
							{view === "Bookmarks" && !profile && (
								<select
									aria-label="Collection filter"
									value={shelf}
									onChange={(e) => setShelf(e.target.value)}
								>
									{["All collections", ...shelves].map((k) => (
										<option key={k}>{k}</option>
									))}
								</select>
							)}
							<select
								aria-label="Order entries"
								value={order}
								onChange={(e) => setOrder(e.target.value)}
							>
								<option>Feed order</option>
								<option>Most liked</option>
								<option>Most discussed</option>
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
								<h2>
									{!profile && view === "Following" && !following.length
										? "Make this feed yours"
										: "No entries here yet"}
								</h2>
								<p>
									{!profile && view === "Following" && !following.length
										? "Open a community member’s profile and follow them to see their posts here."
										: "Try clearing your search and topic filters, or return to the community feed."}
								</p>
								{!profile && view === "Following" && !following.length && (
									<PeopleToExplore following={following} />
								)}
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
