import { useEffect, useState } from "react";
import {
	castVote,
	validOptions,
	type Post,
	type Photo,
	type Poll,
} from "./model";

async function preview(file: File) {
	if (file.size > 6 * 1024 * 1024)
		throw Error("Choose an image smaller than 6 MB.");
	const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	const jpeg = head[0] === 255 && head[1] === 216 && head[2] === 255;
	const png = [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => head[i] === n);
	const webp =
		String.fromCharCode(...head.slice(0, 4)) === "RIFF" &&
		String.fromCharCode(...head.slice(8, 12)) === "WEBP";
	if (!(jpeg || png || webp)) throw Error("Choose a JPEG, PNG or WebP photo.");
	const bitmap = await createImageBitmap(file);
	try {
		const c = document.createElement("canvas"),
			scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
		c.width = Math.max(1, Math.round(bitmap.width * scale));
		c.height = Math.max(1, Math.round(bitmap.height * scale));
		const ctx = c.getContext("2d");
		if (!ctx) throw Error("Photo preview is unavailable.");
		ctx.fillStyle = "white";
		ctx.fillRect(0, 0, c.width, c.height);
		ctx.drawImage(bitmap, 0, 0, c.width, c.height);
		for (const quality of [0.78, 0.58, 0.35]) {
			const src = c.toDataURL("image/jpeg", quality);
			if (src.length <= 120000) return src;
		}
		throw Error(
			"This photo is too detailed for local storage. Try a smaller image.",
		);
	} finally {
		bitmap.close();
	}
}
export function AttachmentComposer({
	publish,
}: {
	publish: (
		text: string,
		attachment: { photo?: Photo; poll?: Poll },
	) => boolean;
}) {
	const [mode, setMode] = useState(""),
		[text, setText] = useState(""),
		[options, setOptions] = useState(["", ""]),
		[days, setDays] = useState(1),
		[src, setSrc] = useState(""),
		[alt, setAlt] = useState(""),
		[error, setError] = useState(""),
		[busy, setBusy] = useState(false);
	function reset(next: string) {
		setMode(next);
		setText("");
		setOptions(["", ""]);
		setSrc("");
		setAlt("");
		setError("");
		setDays(1);
	}
	return (
		<div className="attachments">
			<div className="attach-actions">
				{["Photo", "Poll"].map((m) => (
					<button
						type="button"
						key={m}
						disabled={busy}
						aria-pressed={mode === m}
						onClick={() => reset(mode === m ? "" : m)}
					>
						{m}
					</button>
				))}
			</div>
			{mode && (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (!text.trim()) return;
						if (mode === "Poll" && !validOptions(options)) {
							setError("Use two to four different, nonempty choices.");
							return;
						}
						if (mode === "Photo" && (!src || !alt.trim())) {
							setError("Choose a photo and describe it before publishing.");
							return;
						}
						if (
							publish(
								text.trim(),
								mode === "Poll"
									? {
											poll: {
												options: options.map((o) => o.trim()),
												vote: null,
												closes: Date.now() + days * 86400000,
											},
										}
									: { photo: { src, alt: alt.trim() } },
							)
						)
							reset("");
					}}
				>
					<label>
						{mode === "Photo" ? "Caption" : "Poll question"}
						<input
							required
							maxLength={400}
							value={text}
							onChange={(e) => setText(e.target.value)}
						/>
					</label>
					{mode === "Poll" ? (
						<>
							{options.map((o, i) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: Choice slots have fixed positions and can only be appended or removed from the end.
								<label key={"choice-" + (i + 1)}>
									Choice {i + 1}
									<input
										maxLength={60}
										required
										value={o}
										onChange={(e) =>
											setOptions(
												options.map((v, j) => (j === i ? e.target.value : v)),
											)
										}
									/>
								</label>
							))}
							{options.length < 4 && (
								<button
									type="button"
									onClick={() => setOptions([...options, ""])}
								>
									Add choice
								</button>
							)}
							{options.length > 2 && (
								<button
									type="button"
									onClick={() => setOptions(options.slice(0, -1))}
								>
									Remove last choice
								</button>
							)}
							<label>
								Duration
								<select
									value={days}
									onChange={(e) => setDays(Number(e.target.value))}
								>
									{[1, 3, 7].map((d) => (
										<option key={d} value={d}>
											{d} {d === 1 ? "day" : "days"}
										</option>
									))}
								</select>
							</label>
						</>
					) : (
						<>
							<label>
								Choose photo
								<input
									type="file"
									disabled={busy}
									accept="image/jpeg,image/png,image/webp"
									onChange={async (e) => {
										const f = e.target.files?.[0];
										e.target.value = "";
										if (!f) return;
										setError("");
										setSrc("");
										setBusy(true);
										try {
											setSrc(await preview(f));
										} catch (err) {
											setError(
												err instanceof Error
													? err.message
													: "Cannot read this photo.",
											);
										} finally {
											setBusy(false);
										}
									}}
								/>
							</label>
							{src && (
								<>
									<img src={src} alt="Selected attachment preview" />
									<button type="button" onClick={() => setSrc("")}>
										Remove photo
									</button>
								</>
							)}
							<label>
								Photo description
								<input
									required
									maxLength={180}
									value={alt}
									onChange={(e) => setAlt(e.target.value)}
								/>
							</label>
						</>
					)}
					{error && <p role="alert">{error}</p>}
					<button type="submit" disabled={busy} className="primary">
						Publish {mode.toLowerCase()}
					</button>
				</form>
			)}
		</div>
	);
}
export function PollCard({
	poll,
	update,
}: {
	poll: Poll;
	update: (fn: (p: Post) => Post) => void;
}) {
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		const t = setTimeout(
			() => setNow(Date.now()),
			Math.max(0, poll.closes - Date.now() + 1),
		);
		return () => clearTimeout(t);
	}, [poll.closes]);
	const closed = now >= poll.closes,
		results = closed || poll.vote !== null;
	return (
		<section aria-label="Poll" className="poll-card">
			{poll.options.map((o, i) =>
				results ? (
					<div key={o}>
						{o} <strong>{poll.vote === i ? "100% · Your vote" : "0%"}</strong>
					</div>
				) : (
					<button
						type="button"
						key={o}
						onClick={() =>
							update((p) =>
								p.poll ? { ...p, poll: castVote(p.poll, i, Date.now()) } : p,
							)
						}
					>
						{o}
					</button>
				),
			)}
			<small>
				{poll.vote === null ? "0 votes" : "1 local vote"} ·{" "}
				{closed ? "Closed" : "Closes " + new Date(poll.closes).toLocaleString()}{" "}
				· On this device
			</small>
		</section>
	);
}
