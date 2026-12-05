import { useId, useState } from "react";
import { UserCheck, UserPlus } from "lucide-react";
import { me } from "../feed/model";
import { people, type Person, type PersonId } from "./model";

export function PersonLink({ person }: { person: Person }) {
	return (
		<a className="person-link" href={"#person-" + person.id}>
			{person.name}
		</a>
	);
}

export function ProfileCard({
	person,
	count,
	following,
	toggle,
}: {
	person: Person;
	count: number;
	following: boolean;
	toggle: () => void;
}) {
	const own = person.name === me;
	const [bio, setBio] = useState(() => {
			try {
				return localStorage.getItem("lamma.profile.bio") || "";
			} catch {
				return "";
			}
		}),
		[editing, setEditing] = useState(false),
		[draft, setDraft] = useState(""),
		[error, setError] = useState("");

	return (
		<header className={"profile-card theme-" + person.theme}>
			<p className="eyebrow">{own ? "Your journal" : "Community member"}</p>
			<div className="profile-heading">
				<span className="avatar" aria-hidden="true">
					{person.initials}
				</span>
				<h1>{person.name}</h1>
			</div>
			<p>{own && bio ? bio : person.bio}</p>
			{own &&
				(editing ? (
					<form
						onSubmit={(e) => {
							e.preventDefault();
							try {
								localStorage.setItem("lamma.profile.bio", draft.trim());
								setBio(draft.trim());
								setEditing(false);
								setError("");
							} catch {
								setError("Unable to save bio.");
							}
						}}
					>
						<label>
							Local bio
							<textarea
								maxLength={160}
								value={draft}
								onChange={(e) => setDraft(e.target.value)}
							/>
						</label>
						<button type="submit">Save bio</button>
						<button type="button" onClick={() => setEditing(false)}>
							Cancel
						</button>
						{error && <p role="alert">{error}</p>}
					</form>
				) : (
					<button
						type="button"
						onClick={() => {
							setDraft(bio);
							setEditing(true);
						}}
					>
						Edit local bio
					</button>
				))}
			<div className="profile-meta">
				<small>
					{count} {count === 1 ? "entry" : "entries"} · Fictional profile
				</small>
				{!own && (
					<button
						type="button"
						className="follow-button"
						aria-pressed={following}
						onClick={toggle}
					>
						{following ? (
							<UserCheck aria-hidden="true" />
						) : (
							<UserPlus aria-hidden="true" />
						)}
						{following ? "Following" : "Follow"}
					</button>
				)}
			</div>
		</header>
	);
}

export function PeopleToExplore({ following }: { following: PersonId[] }) {
	const headingId = useId();
	return (
		<section className="people-module" aria-labelledby={headingId}>
			<h2 id={headingId}>Around the table</h2>
			<p>Meet the people behind the field notes.</p>
			<ul>
				{people
					.filter((person) => person.name !== me)
					.map((person) => (
						<li key={person.id}>
							<span
								className={"mini-avatar theme-" + person.theme}
								aria-hidden="true"
							>
								{person.initials}
							</span>
							<PersonLink person={person} />
							{following.includes(person.id) && (
								<UserCheck aria-label="Following" />
							)}
						</li>
					))}
			</ul>
		</section>
	);
}
