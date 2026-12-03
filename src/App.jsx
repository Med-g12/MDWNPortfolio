import "./App.css";
import React, { useCallback, useEffect, useRef, useState } from "react";
import PortfolioLayout from "./layout/PortfolioLayout";
import Home from "./components/Home";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import VantaBackground from "./components/VantaBackground";
import SecretBgModal from "./components/SecretBgModal";

const VALID_BG_VARIANTS = new Set(["net", "halo", "gradient"]);

function RevealSection({ children, delay = 0 }) {
	const sectionRef = useRef(null);
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const section = sectionRef.current;

		if (!section) return undefined;

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setIsVisible(true);
					observer.unobserve(entry.target);
				}
			},
			{ threshold: 0.05, rootMargin: "0px 0px -20px 0px" },
		);

		observer.observe(section);

		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={sectionRef}
			className={`section-reveal ${isVisible ? "section-reveal--visible" : ""}`}
			style={delay ? { transitionDelay: `${delay}ms` } : undefined}
		>
			{children}
		</div>
	);
}

function App() {
	const [isDarkMode, setIsDarkMode] = useState(() => {
		if (typeof window === "undefined") return true;
		const savedTheme = localStorage.getItem("theme");
		if (savedTheme !== null) {
			return savedTheme === "dark";
		}
		return true;
	});

	const [bgVariant, setBgVariant] = useState(() => {
		if (typeof window === "undefined") return "net";
		const saved = localStorage.getItem("bgVariant");
		return saved && VALID_BG_VARIANTS.has(saved) ? saved : "net";
	});
	const [isSecretModalOpen, setIsSecretModalOpen] = useState(false);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", isDarkMode);
		localStorage.setItem("theme", isDarkMode ? "dark" : "light");
	}, [isDarkMode]);

	useEffect(() => {
		localStorage.setItem("bgVariant", bgVariant);
	}, [bgVariant]);

	useEffect(() => {
		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(), 2500);

		fetch("/api/bg", {
			cache: "no-store",
			signal: controller.signal,
		})
			.then(async (res) => {
				const contentType = res.headers.get("content-type") || "";
				if (!res.ok || !contentType.includes("application/json")) return null;
				return res.json();
			})
			.then((data) => {
				if (data?.variant && VALID_BG_VARIANTS.has(data.variant)) {
					setBgVariant((prev) =>
						prev === data.variant ? prev : data.variant,
					);
				}
			})
			.catch(() => {
				// Ignore transient network errors; keep cached/default variant
			})
			.finally(() => {
				clearTimeout(timeoutId);
			});

		return () => {
			clearTimeout(timeoutId);
			controller.abort();
		};
	}, []);

	const handleCloseSecretModal = useCallback(() => {
		setIsSecretModalOpen(false);
	}, []);

	useEffect(() => {
		if ("scrollRestoration" in window.history) {
			window.history.scrollRestoration = "manual";
		}

		window.scrollTo({ top: 0, left: 0, behavior: "instant" });
	}, []);

	return (
		<React.Fragment>
			<VantaBackground isDarkMode={isDarkMode} variant={bgVariant} />

			<PortfolioLayout
				isDarkMode={isDarkMode}
				onToggleDarkMode={() => setIsDarkMode((current) => !current)}
				onOpenSecretModal={() => setIsSecretModalOpen(true)}
			>
				<Home />
				<RevealSection>
					<About />
				</RevealSection>
				<RevealSection>
					<Skills />
				</RevealSection>
				<RevealSection>
					<Projects />
				</RevealSection>
			</PortfolioLayout>

			<SecretBgModal
				isOpen={isSecretModalOpen}
				onClose={handleCloseSecretModal}
				currentVariant={bgVariant}
				onSelectVariant={setBgVariant}
			/>
		</React.Fragment>
	);
}

export default App;
