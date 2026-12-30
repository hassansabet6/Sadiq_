/* Counts a visit, a check or a click. Runs on Vercel, next to the website.
   It adds the country and city that Vercel works out for the request, plus the device, system and browser.
   The IP address is never read, stored or passed on, and no message, file or email address is accepted here. */
const SUPABASE_URL = 'https://tfntjgonjyfsrjszyatt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Nov1qu3BAMB4d9juoFxhZg_6pLSt9N2'; // The public key, the same one as in index.html.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EVENTS = ['page', 'check', 'gate', 'signup', 'shortcut_add', 'shortcut_use', 'early_access'];
const PAGES = ['home', 'verify', 'work', 'shortcut', 'directory', 'about', 'contact', 'unsubscribe'];
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\/|curl|wget|python|axios|node-fetch|monitor|scan/i;

function readAgent(ua, hint) {
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'ChromeOS' : /Macintosh/.test(ua) ? (hint === 'touch' ? 'iOS' : 'macOS') : /Linux/.test(ua) ? 'Linux' : 'Unknown';
  const tablet = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) || (/Macintosh/.test(ua) && hint === 'touch');
  const browser = /Instagram/.test(ua) ? 'Instagram app' : /FBAN|FBAV/.test(ua) ? 'Facebook app' : /LinkedInApp/.test(ua) ? 'LinkedIn app' : /Edg(?:e|A|iOS)?\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  return { os, browser, device: tablet ? 'Tablet' : os === 'iOS' || (os === 'Android') ? 'Phone' : os === 'Unknown' ? 'Unknown' : 'Computer' };
}

module.exports = async (req, res) => {
  const end = code => { res.statusCode = code; res.setHeader('Cache-Control', 'no-store'); res.end(); };
  if (req.method !== 'POST') return end(405);
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return end(204); // Test copies are never counted.
  const site = req.headers['sec-fetch-site']; if (site && site !== 'same-origin') return end(403);
  const ua = String(req.headers['user-agent'] || ''); if (!ua || BOT.test(ua)) return end(204);
  let b = req.body; try { if (typeof b === 'string') b = JSON.parse(b); } catch { return end(400); }
  if (!b || !UUID.test(b.visitor) || !UUID.test(b.visit) || !EVENTS.includes(b.event)) return end(400);
  const place = k => { try { return decodeURIComponent(String(req.headers[k] || '')); } catch { return ''; } }, a = readAgent(ua, b.touch ? 'touch' : '');
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/track_event', {
      method: 'POST', headers: { 'content-type': 'application/json', apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ p_visitor: b.visitor, p_visit: b.visit, p_event: b.event, p_page: PAGES.includes(b.page) ? b.page : '', p_source: String(b.source || '').replace(/[^\p{L}\p{N} .()-]/gu, '').slice(0, 60), p_device: a.device, p_os: a.os, p_browser: a.browser, p_country: place('x-vercel-ip-country'), p_city: place('x-vercel-ip-city') }),
    });
    return end(r.ok ? 204 : 502);
  } catch { return end(502); }
};
module.exports.readAgent = readAgent;
