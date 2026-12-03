import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, Loader2, Lock, Sparkles, X } from "lucide-react";

const BACKGROUND_OPTIONS = [
	{
		id: "net",
		label: "Vanta Net",
		description: "Interactive 3D dark green mesh network",
		previewClass:
			"bg-gradient-to-br from-black via-emerald-950 to-green-900 border-emerald-500/40",
	},
	{
		id: "halo",
		label: "Vanta Halo",
		description: "Dimmed orbital glow ring",
		previewClass:
			"bg-[radial-gradient(circle_at_center,_#166534_0%,_#052e16_45%,_#000000_80%)] border-green-400/40",
	},
	{
		id: "gradient",
		label: "Plain Gradient",
		description: "Original animated background gradient",
		previewClass:
			"bg-gradient-to-br from-emerald-100 via-green-200 to-sky-100 dark:from-black dark:via-emerald-950 dark:to-slate-950 border-gray-300 dark:border-white/20",
	},
];

async function postBgApi(payload) {
	const response = await fetch("/api/bg", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	const contentType = response.headers.get("content-type") || "";
	if (!contentType.includes("application/json")) {
		throw new Error(
			"Global API unavailable here. Deploy to Vercel or run 'vercel dev'.",
		);
	}
	const data = await response.json();
	if (!response.ok) {
		const err = new Error(data?.error || "Request failed.");
		err.status = response.status;
		throw err;
	}
	return data;
}

const SecretBgModal = ({
	isOpen,
	onClose,
	currentVariant,
	onSelectVariant,
}) => {
	const [password, setPassword] = useState("");
	const [verifiedPassword, setVerifiedPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState("");
	const [syncStatus, setSyncStatus] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [savingId, setSavingId] = useState(null);
	const [isUnlocked, setIsUnlocked] = useState(false);
	const inputRef = useRef(null);

	const handleClose = useCallback(() => {
		setPassword("");
		setVerifiedPassword("");
		setShowPassword(false);
		setError("");
		setSyncStatus("");
		setIsSubmitting(false);
		setSavingId(null);
		setIsUnlocked(false);
		onClose();
	}, [onClose]);

	useEffect(() => {
		if (!isOpen) return undefined;

		const timer = setTimeout(() => {
			inputRef.current?.focus();
		}, 50);

		const onKeyDown = (e) => {
			if (e.key === "Escape") handleClose();
		};
		window.addEventListener("keydown", onKeyDown);

		return () => {
			clearTimeout(timer);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [isOpen, handleClose]);

	if (!isOpen) return null;

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (isSubmitting) return;

		setError("");
		setIsSubmitting(true);
		try {
			const data = await postBgApi({ password });
			setVerifiedPassword(password);
			setIsUnlocked(true);
			if (data?.configured === false) {
				setSyncStatus(
					"Unlocked locally. Add Upstash Redis env vars in Vercel for global sync.",
				);
			}
		} catch (err) {
			setError(err.message || "Incorrect password. Try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSelect = async (variantId) => {
		onSelectVariant(variantId);
		setSyncStatus("");
		setSavingId(variantId);
		try {
			await postBgApi({ password: verifiedPassword, variant: variantId });
			setSyncStatus("Saved globally for all visitors.");
		} catch (err) {
			if (err.status === 401) {
				setIsUnlocked(false);
				setVerifiedPassword("");
				setError("Session expired. Please re-enter the password.");
			} else {
				setSyncStatus(err.message || "Applied locally, failed to sync globally.");
			}
		} finally {
			setSavingId(null);
		}
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
			onClick={handleClose}
			role="dialog"
			aria-modal="true"
			aria-labelledby="secret-modal-title"
		>
			<div
				className="relative w-full max-w-md rounded-2xl border border-gray-200/80 bg-white/90 p-5 shadow-2xl transition-all dark:border-green-300/30 dark:bg-zinc-950/85 sm:p-6"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					onClick={handleClose}
					className="absolute right-4 top-4 rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
					aria-label="Close modal"
				>
					<X className="h-4 w-4" />
				</button>

				<div className="mb-5 flex items-center gap-3 pr-8">
					<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-green-950 dark:text-green-300">
						{isUnlocked ? (
							<Sparkles className="h-5 w-5" />
						) : (
							<Lock className="h-5 w-5" />
						)}
					</div>
					<div>
						<h2
							id="secret-modal-title"
							className="text-base font-semibold text-gray-900 dark:text-white sm:text-lg"
						>
							{isUnlocked ? "Background Switcher" : "Secret Settings"}
						</h2>
						<p className="text-xs text-gray-500 dark:text-gray-400">
							{isUnlocked
								? "Choose the global portfolio background"
								: "Enter the password to unlock"}
						</p>
					</div>
				</div>

				{!isUnlocked ? (
					<form onSubmit={handleSubmit} className="space-y-4">
						<div>
							<label
								htmlFor="secret-bg-password"
								className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300"
							>
								Password
							</label>
							<div className="relative">
								<input
									ref={inputRef}
									id="secret-bg-password"
									type={showPassword ? "text" : "password"}
									value={password}
									onChange={(e) => {
										setPassword(e.target.value);
										if (error) setError("");
									}}
									placeholder="Enter secret password..."
									autoComplete="off"
									className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-white/15 dark:bg-black/60 dark:text-white dark:focus:border-green-400 dark:focus:ring-green-400/20"
								/>
								<button
									type="button"
									onClick={() => setShowPassword((prev) => !prev)}
									className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 transition hover:text-gray-700 dark:hover:text-gray-200"
									aria-label={showPassword ? "Hide password" : "Show password"}
								>
									{showPassword ? (
										<EyeOff className="h-4 w-4" />
									) : (
										<Eye className="h-4 w-4" />
									)}
								</button>
							</div>
							{error && (
								<p className="mt-2 text-xs font-medium text-red-500 dark:text-red-400">
									{error}
								</p>
							)}
						</div>

						<div className="flex items-center justify-end gap-2 pt-1">
							<button
								type="button"
								onClick={handleClose}
								className="rounded-xl px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10 sm:text-sm"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={isSubmitting}
								className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 dark:bg-green-300 dark:text-black dark:hover:bg-green-200 sm:text-sm"
							>
								{isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
								Unlock
							</button>
						</div>
					</form>
				) : (
					<div className="space-y-2.5">
						{BACKGROUND_OPTIONS.map((option) => {
							const isSelected = currentVariant === option.id;
							const isSaving = savingId === option.id;
							return (
								<button
									key={option.id}
									type="button"
									onClick={() => handleSelect(option.id)}
									className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border p-3 text-left transition ${isSelected
											? "border-emerald-500 bg-emerald-50/80 dark:border-green-300/70 dark:bg-green-950/50"
											: "border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:border-white/10 dark:hover:border-white/20 dark:hover:bg-white/5"
										}`}
								>
									<span
										className={`h-10 w-10 shrink-0 rounded-lg border ${option.previewClass}`}
									/>
									<div className="min-w-0 flex-1">
										<p className="text-sm font-semibold text-gray-900 dark:text-white">
											{option.label}
										</p>
										<p className="text-xs text-gray-500 dark:text-gray-400">
											{option.description}
										</p>
									</div>
									{isSaving ? (
										<Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-600 dark:text-green-300" />
									) : isSelected ? (
										<Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-green-300" />
									) : null}
								</button>
							);
						})}

						{syncStatus && (
							<p className="pt-1 text-xs text-gray-600 dark:text-gray-300">
								{syncStatus}
							</p>
						)}

						<div className="flex justify-end pt-2">
							<button
								type="button"
								onClick={handleClose}
								className="cursor-pointer rounded-xl bg-gray-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 sm:text-sm"
							>
								Done
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default SecretBgModal;
