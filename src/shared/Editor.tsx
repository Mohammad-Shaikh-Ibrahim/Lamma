import { useId, useState } from "react";
export function Editor({
	label,
	initial = "",
	draftKey,
	action,
	onSave,
	onCancel,
	topics,
}: {
	label: string;
	initial?: string;
	draftKey?: string;
	action: string;
	onSave: (s: string) => void | boolean;
	onCancel?: () => void;
	topics?: React.ReactNode;
}) {
	const [value, setValue] = useState(() => {
			try {
				return draftKey ? (localStorage.getItem(draftKey) ?? initial) : initial;
			} catch {
				return initial;
			}
		}),
		id = useId();
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (value.trim()) {
					if (onSave(value.trim()) === false) return;
					if (draftKey) {
						try {
							localStorage.removeItem(draftKey);
						} catch {
							/* storage unavailable */
						}
					}
					setValue("");
				}
			}}
		>
			<label htmlFor={id}>{label}</label>
			<textarea
				id={id}
				rows={2}
				maxLength={2000}
				value={value}
				placeholder={label}
				onChange={(e) => {
					setValue(e.target.value);
					if (draftKey) {
						try {
							localStorage.setItem(draftKey, e.target.value);
						} catch {
							/* keep in-memory draft */
						}
					}
				}}
			/>
			<div className="formfoot">
				{topics}
				<span className="spacer" />
				{onCancel && (
					<button type="button" onClick={onCancel}>
						Cancel
					</button>
				)}
				<button type="submit" className="primary" disabled={!value.trim()}>
					{action}
				</button>
			</div>
		</form>
	);
}
