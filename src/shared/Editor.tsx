import { useId, useState } from "react";
export function Editor({
	label,
	initial = "",
	action,
	onSave,
	onCancel,
	topics,
}: {
	label: string;
	initial?: string;
	action: string;
	onSave: (s: string) => void;
	onCancel?: () => void;
	topics?: React.ReactNode;
}) {
	const [value, setValue] = useState(initial),
		id = useId();
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (value.trim()) {
					onSave(value.trim());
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
				onChange={(e) => setValue(e.target.value)}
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
