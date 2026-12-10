import { NextResponse } from "next/server";
import { PRODUCT_API_URL, PROVISION_SECRET, instantEnabled, THEMES } from "@/lib/instant";
import { e164Problem, checkE164 } from "@/lib/phone";

export const runtime = "nodejs";
export const maxDuration = 60;

// One address can start a few demos an hour: enough for a real person, not for a script.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(); const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60_000);
  recent.push(now); hits.set(ip, recent); return recent.length > 4;
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, code: "INVALID" }, { status: 400 }); }
  const s = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  if (s("website_url")) return NextResponse.json({ ok: false, code: "FAILED", message: "We couldn't create your demo just now." }, { status: 400 }); // honeypot
  const errors: Record<string, string> = {};
  if (s("company").length < 2) errors.company = "Enter your company name";
  else if (s("company").length > 80) errors.company = "Keep it under 80 characters"; // the product cuts names at 80, so say so instead of shortening it silently
  if (!s("name")) errors.name = "Enter your name";
  if (!EMAIL.test(s("email"))) errors.email = "Enter an email address like name@company.com";
  if ((typeof b.password === "string" ? b.password : "").length < 8) errors.password = "Use at least 8 characters";
  { const m = e164Problem(s("phone")); if (m) errors.phone = m; }
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, code: "INVALID", errors }, { status: 422 });
  if (!instantEnabled()) return NextResponse.json({ ok: false, code: "NOT_CONFIGURED" }, { status: 503 });
  const ip = (req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "local").split(",")[0].trim().slice(0, 64);
  if (limited(ip)) return NextResponse.json({ ok: false, code: "RATE_LIMITED", message: "You've started several demos in the last hour. Try again later, or book a demo with us." }, { status: 429 });

  // Where the person is and which page they signed up on, for the Toursside owner's companies list. The country and
  // city are what the hosting platform (Vercel) sees for the visitor's connection; the IP address itself is not sent.
  const header = (k: string) => { try { return decodeURIComponent(req.headers.get(k) ?? "").trim(); } catch { return ""; } };
  const country = /^[A-Z]{2}$/.test(header("x-vercel-ip-country")) ? header("x-vercel-ip-country") : "";
  const city = header("x-vercel-ip-city").slice(0, 80);
  let source = "";
  try {
    const ref = new URL(req.headers.get("referer") ?? "");
    const page = ref.pathname === "/" ? "Home page" : ref.pathname.replace(/\/$/, "");
    const utm = [ref.searchParams.get("utm_source"), ref.searchParams.get("utm_campaign")].filter(Boolean).join(" / ");
    source = `${page}${utm ? ` (${utm})` : ""}`.slice(0, 80);
  } catch { /* no referring page */ }
  // The browser's own record of how they first found us is better than the page they happened to sign up on.
  { const f = (b.ctx as { first?: { ref?: string; landing?: string; utm?: Record<string, string> } } | undefined)?.first;
    if (f && typeof f === "object") { const utm = f.utm && typeof f.utm === "object" ? [f.utm.source, f.utm.campaign].filter((x) => typeof x === "string").join(" / ") : "";
      const from = typeof f.ref === "string" && f.ref ? f.ref.split("/")[0] : utm ? "" : "Direct"; source = [from, utm && `(${utm})`].filter(Boolean).join(" ").slice(0, 80) || source; } }

  // Everything we know about this sign-up, for the lead profile in the control panel (see lib/lead-profile.ts in the app):
  // the device (from the browser's own description), where the connection is, and the visit history the browser kept.
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 300);
  const ctx = (b.ctx && typeof b.ctx === "object" ? b.ctx : {}) as Record<string, unknown>;
  const clip = (x: unknown, n = 120): unknown => typeof x === "string" ? x.slice(0, n) : typeof x === "number" || typeof x === "boolean" || x === null ? x
    : Array.isArray(x) ? x.slice(0, 15).map((y) => clip(y, n)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).slice(0, 20).map(([k, y]) => [k.slice(0, 30), clip(y, n)])) : null;
  const ph = checkE164(s("phone"));
  const lead = {
    ua, device: /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop",
    os: /Windows/.test(ua) ? "Windows" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "",
    browser: /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "",
    inApp: /FBAN|FBAV|Instagram|LinkedInApp|Line\//.test(ua) ? (/Instagram/.test(ua) ? "Instagram" : /LinkedIn/.test(ua) ? "LinkedIn" : "Facebook") : "",
    region: header("x-vercel-ip-country-region").slice(0, 20), lat: header("x-vercel-ip-latitude").slice(0, 12), lon: header("x-vercel-ip-longitude").slice(0, 12), ipTz: header("x-vercel-ip-timezone").slice(0, 40),
    phoneCountry: ph.iso, signupPage: s("plan") ? "Pricing / subscribe" : "Instant demo", plan: s("plan").slice(0, 20), billing: s("billing").slice(0, 10),
    ...(clip(ctx) as Record<string, unknown>),
  };

  try {
    const res = await fetch(`${PRODUCT_API_URL}/api/provision`, {
      method: "POST", cache: "no-store",
      headers: { Authorization: `Bearer ${PROVISION_SECRET}`, "Content-Type": "application/json" },
      body: JSON.stringify({ company: s("company"), name: s("name"), email: s("email"), password: b.password, theme: THEMES.some((t) => t.id === s("theme")) ? s("theme") : "ocean", phone: s("phone").slice(0, 40), country, city, source, lead,
        // Coming from the pricing page: the chosen plan travels with the sign-up, so the workspace opens on "how to pay".
        ...(["starter", "growth", "business"].includes(s("plan").toLowerCase()) ? { plan: s("plan"), billing: s("billing") === "annual" ? "annual" : "monthly", currency: s("currency").slice(0, 3) } : {}) }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) return NextResponse.json({ ok: true, loginUrl: data.loginUrl, url: data.url });
    if (res.status === 422 || res.status === 409) return NextResponse.json({ ok: false, code: data.code, message: data.message }, { status: res.status });
    console.error("Instant demo failed", res.status, data?.code);
    return NextResponse.json({ ok: false, code: data.code === "FULL" ? "FULL" : "FAILED", message: data.message || "We couldn't create your demo just now." }, { status: 503 });
  } catch (e) {
    console.error("Instant demo failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, code: "FAILED", message: "We couldn't create your demo just now." }, { status: 503 });
  }
}
