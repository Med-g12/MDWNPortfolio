import { useEffect, useState } from "react";

/**
 * Progresses a character reveal count from 0 to totalChars using requestAnimationFrame.
 */
export function useTypewriter({
	totalChars,
	start,
	delayMs = 0,
	msPerChar = 10,
}) {
	const prefersReducedMotion =
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	const [count, setCount] = useState(0);
	const [isTyping, setIsTyping] = useState(false);
	const [isDone, setIsDone] = useState(false);

	useEffect(() => {
		if (!start || prefersReducedMotion) return undefined;

		let rafId = null;
		let startTime = null;

		const delayTimer = setTimeout(() => {
			setIsTyping(true);
			const tick = (timestamp) => {
				if (startTime === null) startTime = timestamp;
				const nextCount = Math.min(
					totalChars,
					Math.floor((timestamp - startTime) / msPerChar),
				);
				setCount(nextCount);

				if (nextCount < totalChars) {
					rafId = requestAnimationFrame(tick);
				} else {
					setIsTyping(false);
					setIsDone(true);
				}
			};
			rafId = requestAnimationFrame(tick);
		}, delayMs);

		return () => {
			clearTimeout(delayTimer);
			if (rafId !== null) cancelAnimationFrame(rafId);
		};
	}, [start, prefersReducedMotion, totalChars, delayMs, msPerChar]);

	if (prefersReducedMotion) {
		return { count: totalChars, isTyping: false, isDone: true };
	}

	return { count, isTyping, isDone };
}
