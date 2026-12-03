import { createHash, timingSafeEqual } from "node:crypto";

const REDIS_KEY = "portfolio:bg_variant";
const VALID_VARIANTS = new Set(["net", "halo", "gradient"]);

function sanitizeEnv(value) {
	return (value || "").trim().replace(/^["']|["']$/g, "");
}

function getRedisConfig() {
	let url = sanitizeEnv(
		process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
	).replace(/\/$/, "");
	if (url && !/^https?:\/\//i.test(url)) {
		url = `https://${url}`;
	}
	const token = sanitizeEnv(
		process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
	);
	return { url, token, configured: Boolean(url && token) };
}

function verifyPassword(input) {
	if (typeof input !== "string" || input.length === 0) return false;
	const expected =
		process.env.SECRET_BG_PASSWORD || "angmanghilabotpangit123";
	const a = createHash("sha256").update(input).digest();
	const b = createHash("sha256").update(expected).digest();
	return timingSafeEqual(a, b);
}

function parseBody(body) {
	if (!body) return {};
	if (typeof body === "string") {
		try {
			return JSON.parse(body);
		} catch {
			return {};
		}
	}
	return typeof body === "object" ? body : {};
}

export default async function handler(req, res) {
	res.setHeader("Cache-Control", "no-store, max-age=0");

	const { url, token, configured } = getRedisConfig();

	if (req.method === "GET") {
		if (!configured) {
			return res.status(200).json({ variant: null, configured: false });
		}

		try {
			const response = await fetch(
				`${url}/get/${encodeURIComponent(REDIS_KEY)}`,
				{
					headers: { Authorization: `Bearer ${token}` },
					signal: AbortSignal.timeout(2500),
				},
			);

			if (!response.ok) {
				return res.status(200).json({
					variant: null,
					configured: true,
					degraded: true,
					upstreamStatus: response.status,
				});
			}

			const data = await response.json();
			const variant = VALID_VARIANTS.has(data?.result) ? data.result : "net";
			return res.status(200).json({ variant, configured: true });
		} catch {
			return res
				.status(200)
				.json({ variant: null, configured: true, degraded: true });
		}
	}

	if (req.method === "POST") {
		const { password, variant } = parseBody(req.body);

		if (!verifyPassword(password)) {
			return res.status(401).json({ error: "Incorrect password. Try again." });
		}

		if (variant === undefined) {
			return res.status(200).json({ ok: true, configured });
		}

		if (!VALID_VARIANTS.has(variant)) {
			return res.status(400).json({ error: "Invalid background option." });
		}

		if (!configured) {
			return res.status(503).json({
				error:
					"Upstash Redis env vars are missing. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel.",
			});
		}

		try {
			const response = await fetch(
				`${url}/set/${encodeURIComponent(REDIS_KEY)}/${encodeURIComponent(variant)}`,
				{
					method: "POST",
					headers: { Authorization: `Bearer ${token}` },
					signal: AbortSignal.timeout(3000),
				},
			);

			if (!response.ok) {
				return res
					.status(502)
					.json({ error: "Failed to save background to Upstash Redis." });
			}

			return res.status(200).json({ ok: true, variant });
		} catch {
			return res
				.status(504)
				.json({ error: "Timed out connecting to Upstash Redis." });
		}
	}

	res.setHeader("Allow", "GET, POST");
	return res.status(405).json({ error: "Method not allowed." });
}
