/* =====================================================================
   VISITOR COUNTS, EMAIL LIST, FREE CHECKS AND THE EMAIL SHORTCUT
   Nothing here can change a result. Counting runs only on the live website, never on a
   test copy, on this computer, for a signed-in admin, or for someone who switched sharing off.
   ===================================================================== */
const keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const newId = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));

/* --- Where did this visit come from? Only what the browser or a tagged link says. Never a guess. --- */
const SOURCES = [[/(?:^|\.)instagram\.com$|^ig$|^instagram$/, 'Instagram'], [/(?:^|\.)whatsapp\.com$|^wa\.me$|^com\.whatsapp|^whatsapp$/, 'WhatsApp'], [/(?:^|\.)linkedin\.com$|^lnkd\.in$|^com\.linkedin|^linkedin$/, 'LinkedIn'], [/(?:^|\.)google\.[a-z.]+$|^com\.google|^google$/, 'Google'], [/(?:^|\.)bing\.com$/, 'Bing'], [/(?:^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(?:^|\.)(?:facebook\.com|fb\.com)$|^facebook$/, 'Facebook'], [/^t\.co$|(?:^|\.)(?:x|twitter)\.com$|^x$|^twitter$/, 'X'], [/(?:^|\.)tiktok\.com$|^tiktok$/, 'TikTok'], [/(?:^|\.)(?:chatgpt|openai)\.com$/, 'ChatGPT'], [/^mail\.|(?:^|\.)outlook\.|^email$|^newsletter$/, 'Email']];
function whereFrom() {
  const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase().slice(0, 40), name = h => SOURCES.find(x => x[0].test(h))?.[1];
  if (tag && /^[a-z0-9._ -]+$/.test(tag)) return name(tag) || tag; if (/Instagram/.test(navigator.userAgent)) return 'Instagram'; if (/LinkedInApp/.test(navigator.userAgent)) return 'LinkedIn';
  let h = ''; try { const u = new URL(document.referrer); h = u.hostname.replace(/^www\./, ''); if (u.origin === location.origin) h = ''; } catch {}
  return h ? h.startsWith('mail.google.') ? 'Email' : name(h) || h : 'Direct or unknown';
}
let visit = null;
function visitNow() { // A visit ends after 30 quiet minutes.
  if (!visit) try { visit = JSON.parse(sessionStorage.getItem('sadiq.visit')); } catch {}
  if (!visit?.id || Date.now() - visit.at > 18e5) visit = { id: newId(), source: whereFrom() }; visit.at = Date.now(); try { sessionStorage.setItem('sadiq.visit', JSON.stringify(visit)); } catch {} return visit;
}
const counting = () => LIVE && CLOUD && sharing() && !unlocked && keep.get('sadiq.admin') !== 'yes' && !navigator.webdriver && !navigator.globalPrivacyControl;
function track(event) {
  if (!counting()) return; let id = keep.get('sadiq.visitor'); if (!id) keep.set('sadiq.visitor', id = newId()); const v = visitNow();
  fetch('/api/event', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ visitor: id, visit: v.id, event, page: page === 'admin' ? '' : page, source: v.source, touch: navigator.maxTouchPoints > 1 }) }).catch(() => {});
}
onPage = p => { if (p !== 'admin') track('page'); if (p === 'work') drawWork(); if (p === 'admin') { $('joinTab').hidden = true; closePop(); } else drawTab(); if (p === 'verify') takeShortcut(); if (p === 'unsubscribe') drawLeave(); };

/* --- Email list. The address goes to the list only when the visitor presses the button. --- */
const member = () => keep.get('sadiq.member') === 'yes', onList = () => keep.get('sadiq.list') === 'yes';
async function joinList(email, source, weekly, early = false) {
  if (!LIVE || !CLOUD) return 'test';
  try { await cloudReady; if (!sb) throw new Error('offline'); const { error } = await sb.rpc('join_list', { p_email: email, p_source: source, p_weekly: weekly, p_early: early }); if (error) throw error; track('signup'); return 'ok'; } catch (e) { console.warn('Sadiq: the email address was not saved.', e?.message || e); return 'failed'; }
}
const joined = weekly => { keep.set('sadiq.member', 'yes'); if (weekly) keep.set('sadiq.list', 'yes'); drawTab(); };
function mailForm(form, input, err, source, weekly, done) {
  form.onsubmit = async e => {
    e.preventDefault(); const v = input.value.trim(), b = form.querySelector('button:not([type=button])'); err.textContent = ''; if (!EMAIL_OK.test(v)) { err.textContent = 'Check your email address.'; input.focus(); return; }
    b.disabled = true; const w = weekly(), how = await joinList(v, source, w, source === 'early_access'); b.disabled = false;
    if (how === 'failed' && source !== 'gate') { err.textContent = 'It could not be saved just now. Please try again in a minute.'; return; } if (how !== 'failed') joined(w); else keep.set('sadiq.member', 'yes'); done(how);
  };
}

/* --- Three free checks, then an email address. Samples are free, and only finished checks count. --- */
const FREE = 3, freeUsed = () => Math.max(0, +keep.get('sadiq.checks') || 0); let afterGate = null;
/* Returns true when the check may run. */
function mayCheck(sample) { if (sample || member() || unlocked || freeUsed() < FREE) return true; afterGate = scan; $('askErr').textContent = ''; $('ask').showModal(); track('gate'); return false; }
function checked(sample) {
  if (sample) return; keep.set('sadiq.checks', freeUsed() + 1); track('check'); drawFree();
  if (!onList() && !$('ask').open && Date.now() - (+keep.get('sadiq.pop') || 0) > 14 * DAY) setTimeout(() => { if (page === 'verify' && !$('results').hidden && !document.querySelector('dialog[open]')) openPop(); }, 6000);
}
function drawFree() { const left = FREE - freeUsed(), x = $('freeLeft'); x.hidden = member() || unlocked || left === FREE; x.textContent = left > 0 ? `${left} free ${left === 1 ? 'check' : 'checks'} left. After that, add your email to keep checking for free.` : 'Add your email to keep checking for free.'; }
$('askClose').onclick = () => $('ask').close();
mailForm($('askForm'), $('askMail'), $('askErr'), 'gate', () => $('askWeekly').checked, () => { $('ask').close(); drawFree(); const f = afterGate; afterGate = null; f?.(); });

/* --- Small card after a check, and the corner tab --- */
const closePop = () => { $('joinPop').hidden = true; if (page !== 'admin') drawTab(); };
function openPop() { $('joinForm').hidden = false; $('joinDone').hidden = true; $('joinErr').textContent = ''; $('joinPop').hidden = false; $('joinTab').hidden = true; }
function drawTab() { $('joinTab').hidden = page === 'admin' || page === 'unsubscribe' || onList() || !$('joinPop').hidden || Date.now() - (+keep.get('sadiq.tab') || 0) < 30 * DAY; }
$('joinOpen').onclick = () => { openPop(); $('joinMail').focus(); }; $('joinHide').onclick = () => { keep.set('sadiq.tab', Date.now()); drawTab(); };
$('joinClose').onclick = () => { keep.set('sadiq.pop', Date.now()); closePop(); };
$('joinPop').addEventListener('keydown', e => { if (e.key === 'Escape') $('joinClose').onclick(); });
mailForm($('joinForm'), $('joinMail'), $('joinErr'), 'popup', () => true, how => { $('joinForm').hidden = true; $('joinDone').hidden = false; $('joinDone').textContent = how === 'test' ? 'This is a test copy, so nothing was saved.' : 'You are on the list. Thank you.'; setTimeout(closePop, 5000); drawFree(); });

/* --- Email shortcut: a bookmark that opens Sadiq with the selected text. It reads nothing until it is pressed. --- */
const SHORTCUT = `javascript:(()=>{const t=String(getSelection()).trim().slice(0,6000);window.open('${SITE_URL.replace(/\/+$/, '')}/#/verify?via=shortcut&t='+encodeURIComponent(t),'_blank')})()`;
$('scLink').href = SHORTCUT; $('scLink').onclick = e => { e.preventDefault(); $('scNote').textContent = 'Drag this button to your bookmarks bar. Pressing it here does nothing.'; }; $('scLink').addEventListener('dragend', () => { track('shortcut_add'); $('scNote').textContent = 'If you dropped it on your bookmarks bar, it is ready. Open an email, select the text, and press it.'; });
$('scCopy').onclick = async () => { try { await navigator.clipboard.writeText(SHORTCUT); $('scNote').textContent = 'Copied. Add a new bookmark, name it "Check in Sadiq", and paste this as its address.'; track('shortcut_add'); } catch { $('scNote').textContent = 'Your browser blocked copying. Drag the button instead.'; } };
mailForm($('scForm'), $('scMail'), $('scErr'), 'early_access', () => false, how => { $('scForm').hidden = true; $('scDone').hidden = false; $('scDone').textContent = how === 'test' ? 'This is a test copy, so nothing was saved.' : 'You are on the early access list. We will write to you once, when it is ready to try.'; track('early_access'); drawFree(); });
function takeShortcut() {
  const q = location.hash.split('?')[1]; if (!q) return; const p = new URLSearchParams(q), t = (p.get('t') || '').slice(0, 6000), ext = p.get('via') === 'extension', via = ext || p.get('via') === 'shortcut', from = (p.get('s') || '').replace(/[\r\n]/g, ' ').slice(0, 300); history.replaceState(null, '', location.pathname + location.search + '#/verify'); if (!via) return;
  $('reset').onclick(); setTab('text'); $('msg').value = t; if (from) $('sender').value = from; track('shortcut_use'); $('inputErr').textContent = ''; $('fromMail').hidden = false; $('fromMail').textContent = t && from ? 'The sender and text came from your email. Press Verify.' : t ? 'This text came from your email. Add the sender\u2019s address below if you can, then press Verify.' : 'No text was selected. Select the text in your email first, then press the shortcut again, or paste it here.';
}
for (const id of ['msg', 'reset']) $(id).addEventListener(id === 'msg' ? 'input' : 'click', () => { $('fromMail').hidden = true; });

/* --- Leaving the list, from the link at the bottom of each email --- */
function drawLeave() { const t = new URLSearchParams(location.hash.split('?')[1] || '').get('t') || ''; $('leaveGo').hidden = !/^[0-9a-f-]{36}$/i.test(t); if ($('leaveGo').hidden) $('leaveText').textContent = 'This link is not complete. Open it again from the bottom of the email you received.';
  $('leaveGo').onclick = async () => { $('leaveGo').disabled = true; try { await cloudReady; const { error } = await sb.rpc('leave_list', { p_token: t }); if (error) throw error; $('leaveText').textContent = 'Done. You will not receive any more emails from Sadiq.'; $('leaveGo').hidden = true; keep.set('sadiq.list', 'no'); } catch { $('leaveText').textContent = 'That did not go through. Please try again in a minute.'; $('leaveGo').disabled = false; } }; }
