/* Zero-dependency Vercel Serverless Function: /api/site-audit
 * Instant live SEO, Mobile, AEO/JSON-LD, Speed & Security Header auditor
 * Runs directly on khatuuniversal.in (zero Render cold-start, zero CORS errors).
 */
"use strict";

function isPrivateHost(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!h || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^0\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  if (h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) return true;
  return false;
}

function getAllowedOrigin(origin) {
  const o = String(origin || "").trim();
  const allowed = [
    "https://www.khatuuniversal.in",
    "https://khatuuniversal.in",
    "http://localhost:3000",
    "http://localhost:8000",
  ];
  return allowed.includes(o) ? o : "";
}

module.exports = async function handler(req, res) {
  const origin = getAllowedOrigin(req.headers && req.headers.origin);
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  if (!body || typeof body !== "object") body = {};

  let rawUrl = String(body.url || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/^["'\s]+|["'\s]+$/g, "");
  if (!rawUrl) return res.status(400).json({ ok: false, error: "Please enter a valid domain or URL." });
  if (!/^https?:\/\//i.test(rawUrl)) rawUrl = "https://" + rawUrl;

  let parsed;
  try { parsed = new URL(rawUrl); } catch (_) {
    return res.status(400).json({ ok: false, error: "Invalid URL format. Example: arunenterprisespryg.in" });
  }
  if (!["http:", "https:"].includes(parsed.protocol) || isPrivateHost(parsed.hostname) || !parsed.hostname.includes(".")) {
    return res.status(400).json({ ok: false, error: "Only public HTTP/HTTPS domains can be audited." });
  }

  const bareHost = parsed.hostname.replace(/^www\./i, "");
  const pathAndQuery = (parsed.pathname || "/") + (parsed.search || "");
  const candidates = [parsed.toString()];
  if (!parsed.hostname.toLowerCase().startsWith("www.")) candidates.push(`https://www.${bareHost}${pathAndQuery}`);
  candidates.push(`http://${bareHost}${pathAndQuery}`);
  if (!parsed.hostname.toLowerCase().startsWith("www.")) candidates.push(`http://www.${bareHost}${pathAndQuery}`);
  const uniqueUrls = Array.from(new Set(candidates));

  let resp = null;
  let finalUrl = parsed.toString();
  let ms = 0;
  let lastErr = null;
  for (const candidate of uniqueUrls) {
    const t0 = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    try {
      const r = await fetch(candidate, {
        signal: ctrl.signal,
        redirect: "follow",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; KhatuSiteDoctor/3.0; +https://www.khatuuniversal.in)",
          "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
      ms = Date.now() - t0;
      resp = r;
      finalUrl = r.url || candidate;
      break;
    } catch (err) {
      lastErr = err;
      const code = (err && err.cause && err.cause.code) || (err && err.code) || "";
      if ((code === "ENOTFOUND" || code === "EAI_AGAIN") && candidate.includes("://www.")) break;
    } finally {
      clearTimeout(timer);
    }
  }

  if (!resp) {
    const code = (lastErr && lastErr.cause && lastErr.cause.code) || (lastErr && lastErr.code) || "";
    const msg = (code === "ENOTFOUND" || code === "EAI_AGAIN")
      ? `Domain "${bareHost}" was not found. Check spelling and try again.`
      : `Could not reach "${bareHost}" right now (${String((lastErr && lastErr.name) || "timeout")}).`;
    return res.status(502).json({ ok: false, error: msg });
  }

  let html = "";
  try { html = (await resp.text()).slice(0, 260000); } catch (_) { html = ""; }

  const getAttr = (tagName, attrVal) => {
    const re1 = new RegExp(`<meta[^>]+${tagName}\\s*=\\s*["']${attrVal}["'][^>]+content\\s*=\\s*["']([^"']*)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]+${tagName}\\s*=\\s*["']${attrVal}["']`, "i");
    const m = html.match(re1) || html.match(re2);
    return m ? m[1].trim().slice(0, 240) : "";
  };
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleM ? titleM[1].replace(/\s+/g, " ").trim().slice(0, 160) : "";
  const desc = getAttr("name", "description");
  const ogTitle = getAttr("property", "og:title");
  const ogImage = getAttr("property", "og:image");
  const twitterCard = getAttr("name", "twitter:card");
  const canonical = /<link[^>]+rel\s*=\s*["']canonical["']/i.test(html);
  const viewport = /<meta[^>]+name\s*=\s*["']viewport["']/i.test(html);
  const hasH1 = /<h1[\s>]/i.test(html);
  const hasLang = /<html[^>]+lang\s*=\s*["'][a-z-]+["']/i.test(html);
  const hasFavicon = /<link[^>]+rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(html);
  const jsonLdCount = (html.match(/type\s*=\s*["']application\/ld\+json["']/gi) || []).length;
  const hasFaqSchema = /FAQPage/i.test(html);
  const h = resp.headers;
  const isHttps = String(finalUrl).toLowerCase().startsWith("https://");
  const sec = {
    https: isHttps,
    hsts: Boolean(h.get("strict-transport-security")),
    csp: Boolean(h.get("content-security-policy")),
    nosniff: String(h.get("x-content-type-options") || "").toLowerCase().includes("nosniff"),
    xfo: Boolean(h.get("x-frame-options")),
    referrer: Boolean(h.get("referrer-policy")),
  };

  const seoScore =
    (title ? 22 : 0) +
    (desc ? 22 : 0) +
    (ogTitle ? 14 : 0) +
    (ogImage ? 14 : 0) +
    (canonical ? 14 : 0) +
    (hasH1 ? 7 : 0) +
    (twitterCard ? 7 : 0);
  const aeoScore = (jsonLdCount > 0 ? 55 : 0) + (hasFaqSchema ? 25 : 0) + (desc ? 20 : 0);
  const mobileScore = (viewport ? 75 : 20) + (hasLang ? 15 : 0) + (hasFavicon ? 10 : 0);
  const perfScore = ms < 600 ? 96 : ms < 1400 ? 84 : ms < 2800 ? 68 : 48;
  const secCount = Object.values(sec).filter(Boolean).length;
  const secScore = Math.round((secCount / 6) * 100);
  const overall = Math.round((seoScore + aeoScore + mobileScore + perfScore + secScore) / 5);

  const checks = [
    { label: "Page Title", ok: Boolean(title), val: title ? title.slice(0, 60) : "Missing <title>" },
    { label: "Meta Description", ok: Boolean(desc), val: desc ? desc.slice(0, 72) : "Missing meta description" },
    { label: "Open Graph Title", ok: Boolean(ogTitle), val: ogTitle ? "Present" : "Missing og:title" },
    { label: "Open Graph Image", ok: Boolean(ogImage), val: ogImage ? "Present" : "Missing og:image" },
    { label: "Canonical URL", ok: canonical, val: canonical ? "Configured" : "Missing rel=canonical" },
    { label: "Mobile Viewport", ok: viewport, val: viewport ? "Responsive" : "Missing viewport meta" },
    { label: "Main H1 Heading", ok: hasH1, val: hasH1 ? "Found" : "Missing <h1>" },
    { label: "JSON-LD Schema (AEO)", ok: jsonLdCount > 0, val: jsonLdCount > 0 ? `${jsonLdCount} block(s)` : "Missing JSON-LD" },
    { label: "FAQ Schema", ok: hasFaqSchema, val: hasFaqSchema ? "Present" : "Missing FAQPage" },
    { label: "HTTPS Encryption", ok: sec.https, val: sec.https ? "Secure" : "Not HTTPS" },
    { label: "HSTS Header", ok: sec.hsts, val: sec.hsts ? "Enabled" : "Missing" },
    { label: "CSP / X-Frame / nosniff", ok: sec.csp || sec.nosniff, val: `CSP:${sec.csp ? "✓" : "×"} XFO:${sec.xfo ? "✓" : "×"} nosniff:${sec.nosniff ? "✓" : "×"}` },
  ];

  return res.status(200).json({
    ok: true,
    url: finalUrl,
    status: resp.status,
    responseMs: ms,
    source: "Instant Edge Audit",
    scores: { overall, seo: seoScore, aeo: aeoScore, mobile: mobileScore, performance: perfScore, security: secScore },
    details: { title, desc, ogTitle: Boolean(ogTitle), ogImage: Boolean(ogImage), canonical, viewport, hasH1, jsonLdCount, hasFaqSchema, sec },
    checks,
  });
};
