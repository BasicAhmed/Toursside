// Phone numbers for the sign-up forms: the country picker's list, and the checks that make sure a number can be called
// and reached on WhatsApp. Used by the form (as people type) and by the server (the same rules, so they always agree).
// - Numbers are stored in international form: +<country code><number>, digits only, e.g. +201001234567.
// - `len` is how many digits the number has after the country code (without the leading 0 people often type).
// - `mobile` (where known) is how mobile numbers start, so a landline or a typo is caught before it reaches us.

export type PhoneCountry = { iso: string; name: string; code: string; len: number[]; mobile?: RegExp; example: string };

// Toursside's markets first, then the rest alphabetically.
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: "EG", name: "Egypt", code: "20", len: [10], mobile: /^1[0125]/, example: "100 123 4567" },
  { iso: "SA", name: "Saudi Arabia", code: "966", len: [9], mobile: /^5/, example: "50 123 4567" },
  { iso: "AE", name: "United Arab Emirates", code: "971", len: [9], mobile: /^5/, example: "50 123 4567" },
  { iso: "QA", name: "Qatar", code: "974", len: [8], mobile: /^[3567]/, example: "3312 3456" },
  { iso: "KW", name: "Kuwait", code: "965", len: [8], mobile: /^[569]/, example: "500 12345" },
  { iso: "BH", name: "Bahrain", code: "973", len: [8], mobile: /^3/, example: "3600 1234" },
  { iso: "OM", name: "Oman", code: "968", len: [8], mobile: /^[79]/, example: "9212 3456" },
  { iso: "JO", name: "Jordan", code: "962", len: [9], mobile: /^7[789]/, example: "79 012 3456" },
  { iso: "LB", name: "Lebanon", code: "961", len: [7, 8], example: "71 123 456" },
  { iso: "MA", name: "Morocco", code: "212", len: [9], mobile: /^[67]/, example: "650 123456" },
  { iso: "TN", name: "Tunisia", code: "216", len: [8], example: "20 123 456" },
  { iso: "DZ", name: "Algeria", code: "213", len: [9], mobile: /^[567]/, example: "551 23 45 67" },
  { iso: "IQ", name: "Iraq", code: "964", len: [10], mobile: /^7/, example: "790 123 4567" },
  { iso: "SD", name: "Sudan", code: "249", len: [9], mobile: /^[19]/, example: "91 123 1234" },
  { iso: "LY", name: "Libya", code: "218", len: [9], mobile: /^9/, example: "91 234 5678" },
  { iso: "PS", name: "Palestine", code: "970", len: [9], mobile: /^5/, example: "59 912 3456" },
  { iso: "TR", name: "Turkey", code: "90", len: [10], mobile: /^5/, example: "501 234 5678" },
  { iso: "MY", name: "Malaysia", code: "60", len: [9, 10], mobile: /^1/, example: "12 345 6789" },
  { iso: "GB", name: "United Kingdom", code: "44", len: [10], mobile: /^7/, example: "7400 123456" },
  { iso: "US", name: "United States", code: "1", len: [10], example: "201 555 0123" },
  { iso: "CA", name: "Canada", code: "1", len: [10], example: "506 234 5678" },
  { iso: "AU", name: "Australia", code: "61", len: [9], mobile: /^4/, example: "412 345 678" },
  { iso: "BE", name: "Belgium", code: "32", len: [8, 9], example: "470 12 34 56" },
  { iso: "CN", name: "China", code: "86", len: [11], mobile: /^1/, example: "131 2345 6789" },
  { iso: "DE", name: "Germany", code: "49", len: [10, 11], mobile: /^1/, example: "151 23456789" },
  { iso: "ES", name: "Spain", code: "34", len: [9], example: "612 34 56 78" },
  { iso: "ET", name: "Ethiopia", code: "251", len: [9], example: "91 123 4567" },
  { iso: "FR", name: "France", code: "33", len: [9], example: "6 12 34 56 78" },
  { iso: "GR", name: "Greece", code: "30", len: [10], example: "691 234 5678" },
  { iso: "ID", name: "Indonesia", code: "62", len: [9, 10, 11, 12], mobile: /^8/, example: "812 345 6789" },
  { iso: "IN", name: "India", code: "91", len: [10], mobile: /^[6-9]/, example: "81234 56789" },
  { iso: "IT", name: "Italy", code: "39", len: [9, 10], example: "312 345 6789" },
  { iso: "KE", name: "Kenya", code: "254", len: [9], example: "712 123456" },
  { iso: "MV", name: "Maldives", code: "960", len: [7], example: "771 2345" },
  { iso: "NG", name: "Nigeria", code: "234", len: [10], example: "802 123 4567" },
  { iso: "NL", name: "Netherlands", code: "31", len: [9], mobile: /^6/, example: "6 12345678" },
  { iso: "PK", name: "Pakistan", code: "92", len: [10], mobile: /^3/, example: "301 2345678" },
  { iso: "RU", name: "Russia", code: "7", len: [10], example: "912 345 6789" },
  { iso: "SG", name: "Singapore", code: "65", len: [8], example: "8123 4567" },
  { iso: "TH", name: "Thailand", code: "66", len: [9], example: "81 234 5678" },
  { iso: "TZ", name: "Tanzania", code: "255", len: [9], example: "621 234 567" },
  { iso: "ZA", name: "South Africa", code: "27", len: [9], example: "71 123 4567" },
];
export const byIso = (iso: string) => PHONE_COUNTRIES.find((c) => c.iso === iso.toUpperCase());
// Emoji flag from the two letters (shows as letters where flags aren't supported, which is fine).
export const flag = (iso: string) => iso.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));

const digits = (s: string) => s.replace(/[^\d]/g, "");
// Arabic-Indic and Persian digits typed on Arabic keyboards become 0-9.
export const westernDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

// What someone typed or pasted, read as: which country (if the text carries a code) and the national number.
// Handles "+20 100…", "0020100…", "20100…" when it can only be read one way, and the leading 0 of a local number.
export function readPhone(raw: string, current: string): { iso: string; national: string } {
  const t = westernDigits(raw).trim();
  let d = digits(t);
  const intl = t.startsWith("+") || d.startsWith("00");
  if (d.startsWith("00")) d = d.slice(2);
  if (intl) {
    // Longest matching country code wins; for +1 keep the country already chosen if it is the US or Canada.
    const hits = PHONE_COUNTRIES.filter((c) => d.startsWith(c.code)).sort((a, b) => b.code.length - a.code.length);
    const best = hits.find((c) => c.iso === current && c.code === hits[0]?.code) ?? hits[0];
    if (best) return { iso: best.iso, national: d.slice(best.code.length).replace(/^0+/, "") };
  }
  const cur = byIso(current);
  // Typed with the country code but no "+" (e.g. 20100…): accept it when the result has the right length.
  if (cur && d.startsWith(cur.code) && cur.len.includes(d.length - cur.code.length) && !cur.len.includes(d.replace(/^0+/, "").length)) d = d.slice(cur.code.length);
  return { iso: current, national: d.replace(/^0+/, "") };
}

// Is this a number we can call and reach on WhatsApp? Returns "" when fine, else a short, friendly reason.
export function phoneProblem(iso: string, national: string): string {
  const c = byIso(iso); const n = digits(national);
  if (!n) return "Enter your WhatsApp number";
  if (!c) return n.length >= 6 && n.length <= 14 ? "" : "Check the number";
  const want = c.len.length > 1 ? `${c.len[0]} to ${c.len[c.len.length - 1]}` : String(c.len[0]);
  if (n.length < Math.min(...c.len)) return `Too short: numbers in ${c.name} have ${want} digits after +${c.code}`;
  if (n.length > Math.max(...c.len)) return `Too long: numbers in ${c.name} have ${want} digits after +${c.code}`;
  if (!c.len.includes(n.length)) return `Numbers in ${c.name} have ${want} digits after +${c.code}`;
  if (c.mobile && !c.mobile.test(n)) return `That doesn't look like a mobile number in ${c.name}. Use the one with WhatsApp, like ${c.example}`;
  if (/^(\d)\1+$/.test(n)) return "Check the number";
  return "";
}

// Shown in the box as they type: groups of digits like the country's example (e.g. "100 123 4567").
export function formatNational(iso: string, national: string): string {
  const c = byIso(iso); const n = digits(national);
  if (!c) return n.replace(/(\d{3})(?=\d)/g, "$1 ");
  const groups = c.example.split(/\s+/).map((g) => g.length); const out: string[] = []; let i = 0;
  for (const g of groups) { if (i >= n.length) break; out.push(n.slice(i, i + g)); i += g; }
  if (i < n.length) out.push(n.slice(i));
  return out.join(" ");
}

export const toE164 = (iso: string, national: string) => { const c = byIso(iso); return c ? `+${c.code}${digits(national)}` : ""; };
// The server's check of what arrives: "+<code><number>" that passes the same rules.
export function checkE164(v: string): { ok: boolean; iso: string; national: string } {
  const d = digits(v); if (!v.trim().startsWith("+") || d.length < 7 || d.length > 15) return { ok: false, iso: "", national: "" };
  const hits = PHONE_COUNTRIES.filter((c) => d.startsWith(c.code)).sort((a, b) => b.code.length - a.code.length);
  for (const c of hits) { const n = d.slice(c.code.length); if (!phoneProblem(c.iso, n)) return { ok: true, iso: c.iso, national: n }; }
  // A country we don't list: accept any reasonable international number.
  return { ok: !hits.length && d.length >= 8, iso: "", national: d };
}

// What's wrong with a stored "+<code><number>" value, in words (for forms that keep the full number in one value).
export function e164Problem(v: string): string {
  const d = digits(v);
  if (!d) return "Enter your WhatsApp number";
  if (checkE164(v).ok) return "";
  const hit = PHONE_COUNTRIES.filter((c) => d.startsWith(c.code)).sort((a, b) => b.code.length - a.code.length)[0];
  return (hit && phoneProblem(hit.iso, d.slice(hit.code.length))) || "Check the number and the country code";
}
// Split a stored "+<code><number>" back into country and number (for showing it in the field again).
export function splitE164(v: string, fallback: string): { iso: string; national: string } {
  const d = digits(v); if (!d) return { iso: fallback, national: "" };
  const hits = PHONE_COUNTRIES.filter((c) => d.startsWith(c.code)).sort((a, b) => b.code.length - a.code.length);
  const best = hits.find((c) => c.iso === fallback && c.code === hits[0]?.code) ?? hits[0];
  return best ? { iso: best.iso, national: d.slice(best.code.length) } : { iso: fallback, national: d };
}
// A first guess at the visitor's country from their device's time zone (only to pre-select the phone code).
const ZONE: Record<string, string> = { "Africa/Cairo": "EG", "Asia/Riyadh": "SA", "Asia/Dubai": "AE", "Asia/Qatar": "QA", "Asia/Kuwait": "KW", "Asia/Bahrain": "BH", "Asia/Muscat": "OM", "Asia/Amman": "JO", "Asia/Beirut": "LB", "Africa/Casablanca": "MA", "Africa/Tunis": "TN", "Africa/Algiers": "DZ", "Asia/Baghdad": "IQ", "Africa/Khartoum": "SD", "Africa/Tripoli": "LY", "Asia/Gaza": "PS", "Asia/Hebron": "PS", "Europe/Istanbul": "TR", "Asia/Kuala_Lumpur": "MY", "Europe/London": "GB", "Asia/Karachi": "PK", "Asia/Kolkata": "IN", "Asia/Singapore": "SG", "Asia/Jakarta": "ID", "Africa/Nairobi": "KE", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL", "Europe/Athens": "GR", "Australia/Sydney": "AU" };
export function guessCountry(): string { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return ZONE[z] ?? (z.startsWith("America/") ? "US" : "EG"); } catch { return "EG"; } }
