import React, { useEffect, useRef, useState } from "react";
import abtmeImg from "../assets/abtmeimg.jpg";
import { useTypewriter } from "../hooks/useTypewriter";
import TypewriterText from "./TypewriterText";

const HEADING_TEXT = "So, Who am I?";
const ABOUT_TEXT =
	"I'm Medwin Gardose. I enjoy designing and building things with attention to detail, combining creativity with logic. I'm naturally curious and always exploring new ways to make projects both functional and visually appealing. I'm fascinated by how design and technology intersect, and I strive to create work that is thoughtful, intentional, and polished. Every project is an opportunity to learn, experiment, and push the boundaries of what's possible while keeping things practical and user-friendly.";

const About = () => {
	const [hasTriggered, setHasTriggered] = useState(false);
	const textBlockRef = useRef(null);

	useEffect(() => {
		const target = textBlockRef.current;
		if (!target) return undefined;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setHasTriggered(true);
					observer.disconnect();
				}
			},
			{ threshold: 0.2 },
		);

		observer.observe(target);
		return () => observer.disconnect();
	}, []);

	const {
		count: headingCount,
		isTyping: isTypingHeading,
		isDone: isHeadingDone,
	} = useTypewriter({
		totalChars: HEADING_TEXT.length,
		start: hasTriggered,
		delayMs: 450, // Wait for RevealSection's fade-in to settle
		msPerChar: 38,
	});

	const { count: bodyCount, isTyping: isTypingBody } = useTypewriter({
		totalChars: ABOUT_TEXT.length,
		start: isHeadingDone,
		delayMs: 120,
		msPerChar: 5.5,
	});

	const showHeadingCursor = isTypingHeading && headingCount < HEADING_TEXT.length;
	const showBodyCursor = isTypingBody && bodyCount < ABOUT_TEXT.length;

	return (
		<div id="about" className="my-20 lg:my-40 px-6 sm:px-10 lg:px-0">
			<div
				className="py-3 pr-12 sm:pr-50 px-6 text-lg rounded-full w-fit border-2 transition"
				style={{
					borderImage: "linear-gradient(to right, #9ca3af, transparent) 1",
				}}
			>
				About Me
			</div>

			<div className="flex flex-col lg:flex-row justify-between mt-8 lg:mt-5 items-start lg:items-center gap-12 lg:gap-20">
				<div className="hidden lg:flex lg:w-auto justify-start">
					<img
						src={abtmeImg}
						alt="Medwin Gardose"
						className="h-80 sm:h-96 lg:h-120 w-auto rounded-2xl object-cover shadow-2xl"
					/>
				</div>

				<div ref={textBlockRef} className="w-full lg:w-auto max-w-none lg:max-w-2xl">
					<h1 className="text-4xl sm:text-5xl font-light mb-8 sm:mb-15">
						<TypewriterText
							segments={[{ text: HEADING_TEXT }]}
							count={headingCount}
							showCursor={showHeadingCursor}
						/>
					</h1>
					<p className="text-base leading-relaxed text-gray-600 dark:text-gray-300 lg:text-lg lg:w-160">
						<TypewriterText
							segments={[{ text: ABOUT_TEXT }]}
							count={bodyCount}
							showCursor={showBodyCursor}
						/>
					</p>
					<a href="#footer">
						<button className="mt-10 cursor-pointer rounded-full bg-green-200 px-8 py-3 font-semibold text-gray-900 shadow-lg transition hover:bg-green-300 dark:bg-white dark:text-black dark:hover:bg-gray-200 sm:mt-15">
							Contact Me
						</button>
					</a>
				</div>
			</div>
		</div>
	);
};

export default About;
