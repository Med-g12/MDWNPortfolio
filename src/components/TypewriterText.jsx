import React from "react";

/**
 * Renders multi-segment text with a typewriter reveal stacked over an invisible
 * layout-reserving copy to prevent layout shifts while typing.
 */
const TypewriterText = ({
	segments,
	count,
	showCursor = false,
	cursorClassName = "w-[2px]",
}) => {
	const totalChars = segments.reduce((sum, seg) => sum + seg.text.length, 0);
	const fullText = segments.map((seg) => seg.text).join("");
	const segmentsWithOffsets = segments.reduce((acc, seg) => {
		const segStart = acc.length > 0 ? acc[acc.length - 1].segEnd : 0;
		const segEnd = segStart + seg.text.length;
		acc.push({ ...seg, segStart, segEnd });
		return acc;
	}, []);

	const caret = (
		<span
			aria-hidden="true"
			className={`ml-0.5 inline-block h-[1em] align-[-0.12em] bg-current animate-caret-blink ${cursorClassName}`}
		/>
	);

	return (
		<span className="grid">
			<span
				className="col-start-1 row-start-1 invisible select-none pointer-events-none"
				aria-hidden="true"
			>
				{segments.map((seg, idx) => (
					<React.Fragment key={idx}>
						{seg.text}
						{idx < segments.length - 1 && (
							<br className={seg.breakClassName} />
						)}
					</React.Fragment>
				))}
			</span>

			<span className="col-start-1 row-start-1" aria-hidden="true">
				{segmentsWithOffsets.map((seg, idx) => {
					const { segStart, segEnd } = seg;
					const visible = seg.text.slice(0, Math.max(0, count - segStart));
					const isLastSegment = idx === segmentsWithOffsets.length - 1;
					const cursorHere =
						showCursor &&
						((count >= segStart && count < segEnd) ||
							(isLastSegment && count >= totalChars));
					const showBreak = idx < segmentsWithOffsets.length - 1 && count >= segEnd;

					return (
						<React.Fragment key={idx}>
							{visible}
							{cursorHere && caret}
							{showBreak && <br className={seg.breakClassName} />}
						</React.Fragment>
					);
				})}
			</span>

			<span className="sr-only">{fullText}</span>
		</span>
	);
};

export default TypewriterText;
