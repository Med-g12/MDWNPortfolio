import { useEffect, useRef } from "react";
import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";
import HALO from "vanta/dist/vanta.halo.min";

const VantaBackground = ({ isDarkMode, variant = "net" }) => {
	const containerRef = useRef(null);

	useEffect(() => {
		if (variant === "gradient") return undefined;

		const el = containerRef.current;
		if (!el) return undefined;

		if (
			typeof window !== "undefined" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			return undefined;
		}

		const rawEffect = variant === "halo" ? HALO : NET;
		const createEffect =
			typeof rawEffect === "function" ? rawEffect : rawEffect?.default;
		if (typeof createEffect !== "function") return undefined;

		let effect;
		try {
			if (variant === "halo") {
				effect = createEffect({
					el,
					THREE,
					mouseControls: true,
					touchControls: true,
					gyroControls: false,
					minHeight: 200.0,
					minWidth: 200.0,
					backgroundColor: isDarkMode ? 0x0 : 0xc8f8e4,
					baseColor: isDarkMode ? 0x052e16 : 0x14532d,
					size: 1.0,
					amplitudeFactor: 1.0,
					xOffset: 0.0,
					yOffset: 0.0,
				});
			} else {
				effect = createEffect({
					el,
					THREE,
					mouseControls: true,
					touchControls: true,
					gyroControls: false,
					minHeight: 200.0,
					minWidth: 200.0,
					scale: 1.0,
					scaleMobile: 1.0,
					color: isDarkMode ? 0x0a361a : 0x14532d,
					backgroundColor: isDarkMode ? 0x0 : 0xf4fdf8,
					points: 10,
					maxDistance: 20,
					spacing: 15,
					showDots: true,
				});
			}
		} catch {
			return undefined;
		}

		return () => {
			if (effect && typeof effect.destroy === "function") {
				effect.destroy();
			}
		};
	}, [isDarkMode, variant]);

	if (variant === "gradient") {
		return <div className="animate-bgGradient" aria-hidden="true" />;
	}

	const backdropClass =
		variant === "halo"
			? "bg-[#c8f8e4] dark:bg-black"
			: "bg-[#f4fdf8] dark:bg-black";

	return (
		<div
			className={`fixed inset-0 -z-10 pointer-events-none ${backdropClass}`}
			aria-hidden="true"
		>
			<div
				key={variant}
				ref={containerRef}
				className={`w-full h-full ${variant === "halo" ? "opacity-40" : ""}`}
			/>
		</div>
	);
};

export default VantaBackground;
