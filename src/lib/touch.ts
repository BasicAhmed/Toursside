// How a visitor found Toursside and what they looked at before signing up, kept in their own browser (localStorage)
// and sent only with a sign-up or demo request. No cookies, no third parties.
// - first: the very first visit (where from, which page, any utm_ tags), last: the most recent visit's source.
// - visits: separate visits (a new one after 30 minutes away), pages: pages seen, viewed: the last pages seen.
export type Touch = { ref: string; landing: string; utm: Record<string, string>; at: number };
export type TouchState = { first: Touch; last: Touch; visits: number; pages: number; seen: string[]; lastAt: number; sessionAt: number };
const KEY = "ts-touch", GAP = 30 * 60_000;

function read(): TouchState | null { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && v.first ? v : null; } catch { return null; } }
function here(): Touch {
  const u = new URL(location.href), utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "ref"]) { const x = u.searchParams.get(k); if (x) utm[k.replace("utm_", "")] = x.slice(0, 80); }
  let ref = ""; try { const r = document.referrer ? new URL(document.referrer) : null; if (r && r.host !== location.host) ref = r.host + r.pathname.slice(0, 60); } catch { /* none */ }
  return { ref, landing: u.pathname.slice(0, 100), utm, at: Date.now() };
}
// Called on every page view (components/Touch.tsx).
export function recordPage() {
  try {
    const now = Date.now(), t = here(), s = read();
    const fresh = !s || now - s.lastAt > GAP;
    const next: TouchState = s
      ? { ...s, last: fresh && (t.ref || Object.keys(t.utm).length) ? t : s.last, visits: s.visits + (fresh ? 1 : 0), pages: s.pages + 1, seen: [...s.seen, t.landing].slice(-15), lastAt: now, sessionAt: fresh ? now : s.sessionAt }
      : { first: t, last: t, visits: 1, pages: 1, seen: [t.landing], lastAt: now, sessionAt: now };
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* private mode: nothing kept */ }
}
// What goes with a sign-up: the visit history plus the device the form was filled on.
export function signupContext() {
  const s = read(), now = Date.now();
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old browser */ }
  const nav = navigator as Navigator & { connection?: { effectiveType?: string }; userAgentData?: { mobile?: boolean; platform?: string } };
  return {
    first: s?.first ?? null, last: s?.last ?? null, visits: s?.visits ?? 1, pages: s?.pages ?? 1, seen: s?.seen ?? [],
    minutesThisVisit: s ? Math.round((now - s.sessionAt) / 60_000) : 0, daysSinceFirst: s ? Math.floor((now - s.first.at) / 86_400_000) : 0,
    screen: `${screen.width}x${screen.height}`, viewport: `${innerWidth}x${innerHeight}`, touch: navigator.maxTouchPoints > 0, dpr: devicePixelRatio,
    tz, langs: (navigator.languages ?? [navigator.language]).slice(0, 4), page: location.pathname,
    net: nav.connection?.effectiveType ?? "", mobileHint: nav.userAgentData?.mobile ?? null, platform: nav.userAgentData?.platform ?? "",
    dark: matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
  };
}
