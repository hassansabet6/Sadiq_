/* =====================================================================
   ADMIN: VISITORS AND EMAIL LIST
   Every number comes straight from the database. A missing number is shown as missing, never estimated.
   ===================================================================== */
let metrics = null, metricsFail = '', people = [], peopleFail = ''; const nf = n => Number(n || 0).toLocaleString('en-GB'), share = (n, all) => !all ? '0%' : n / all < .001 && n ? '<0.1%' : n && n / all < .1 ? (n / all * 100).toFixed(1) + '%' : Math.round(n / all * 100) + '%';
const landName = c => { if (!c) return 'Not known'; try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c); } catch { return c; } };
async function pullMetrics() {
  if (!unlocked) return; const days = +$('mTime').value;
  if (window.SADIQ_DEMO_METRICS && !LIVE) { metrics = window.SADIQ_DEMO_METRICS(days); people = window.SADIQ_DEMO_PEOPLE || []; return drawMetrics(); }
  if (!CLOUD) { metricsFail = 'Visitor numbers need the live database. They are counted only on the live website.'; return drawMetrics(); }
  const [a, b] = await Promise.all([sb.rpc('site_metrics', { p_days: days }), sb.from('subscribers').select('*').order('created_at', { ascending: false }).limit(1000)]);
  const say = e => /find the function|does not exist|schema cache/i.test(e.message) ? 'The new tables are not in the database yet. Run supabase/2026-12-31-website-upgrade.sql in Supabase, then reload this page.' : e.message;
  metricsFail = a.error ? say(a.error) : ''; metrics = a.error ? null : a.data; peopleFail = b.error ? say(b.error) : ''; people = b.data || []; drawMetrics();
}
function drawMetrics() {
  $('mDemo').hidden = LIVE || !window.SADIQ_DEMO_METRICS; $('mFail').hidden = !metricsFail; $('mFail').textContent = metricsFail; $('mBody').hidden = !metrics; drawPeople(); if (!metrics) return; const m = metrics;
  $('mSince').textContent = m.since ? `Counting since ${showDate(new Date(m.since))}.` : 'No visit has been counted yet. Counting starts with the first visitor to the new version.';
  $('mTiles').innerHTML = [['Unique visitors', nf(m.visitors), `${nf(m.visits)} visits`], ['Checks run', nf(m.checks), `by ${nf(m.checkers)} ${m.checkers === 1 ? 'visitor' : 'visitors'}`], ['Visitors who checked', share(m.checkers, m.visitors), 'ran at least one check'], ['Email sign-ups', nf(m.list_new), `${nf(m.list_weekly)} get the weekly email`], ['Conversion rate', share(m.joined, m.visitors), `${nf(m.joined)} of ${nf(m.visitors)} visitors signed up`]].map(([k, v, s]) => `<div><p class="text-sm text-body">${k}</p><b>${v}</b><p class="mt-1.5 text-sm text-body tabular-nums">${s}</p></div>`).join('');
  /* Every day in the period is drawn, including days with no visitors. */
  const days = [], by = new Map(m.daily.map(x => [x.day, x])), end = new Date(dubaiToday() + 'T00:00:00Z'), n = +$('mTime').value || Math.min(90, m.daily.length ? Math.round((end - new Date(m.daily[0].day + 'T00:00:00Z')) / DAY) + 1 : 1);
  for (let i = n - 1; i >= 0; i--) { const d = new Date(end - i * DAY).toISOString().slice(0, 10); days.push(by.get(d) || { day: d, visitors: 0, checks: 0 }); }
  const top = Math.max(1, ...days.map(d => d.visitors)), short = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  $('mTop').textContent = `Highest day: ${nf(Math.max(...days.map(d => d.visitors)))}`;
  $('mDays').innerHTML = days.map(d => `<div><i style="height:${d.visitors ? Math.max(1.5, d.visitors / top * 100) : 0}%"></i><span>${short(d.day)}: ${nf(d.visitors)} ${d.visitors === 1 ? 'visitor' : 'visitors'}, ${nf(d.checks)} ${d.checks === 1 ? 'check' : 'checks'}</span></div>`).join(''); $('mDays').setAttribute('aria-label', `Unique visitors for each day. ${days.filter(d => d.visitors).map(d => `${short(d.day)}: ${d.visitors}`).join(', ') || 'None yet'}.`); $('mFrom').textContent = short(days[0].day); $('mTo').textContent = short(days.at(-1).day);
  const rows = (id, xs, all, name = x => x || 'Not known') => { const max = xs[0]?.[1] || 1; $(id).innerHTML = xs.length ? `<ul class="x-rows">${xs.map(([k, c]) => `<li><i style="width:${c / max * 100}%"></i><span class="truncate">${esc(name(k))}</span><em>${nf(c)}</em><small>${share(c, all)}</small></li>`).join('')}</ul>` : '<p class="text-sm text-body">Nothing yet.</p>'; };
  rows('mSources', m.sources, m.visits); rows('mCountries', m.countries, m.visitors, landName); rows('mCities', m.cities, m.visitors); rows('mDevices', m.devices, m.visitors); rows('mSystems', m.systems, m.visitors); rows('mBrowsers', m.browsers, m.visitors);
  rows('mPages', m.pages, m.visitors, k => ({ home: 'Home', verify: 'Verify', work: 'Work Checks', shortcut: 'Email shortcut', directory: 'Official Directory', about: 'About Us', contact: 'Contact & Report', unsubscribe: 'Unsubscribe' })[k] || 'Other');
  $('mShortcut').innerHTML = [['Dragged or copied the shortcut', m.shortcut.added], ['Used it in the last 7 days', m.shortcut.active7], ['Used it in the last 30 days', m.shortcut.active30], ['Times it was used in this period', m.shortcut.uses], ['On the extension waiting list', m.shortcut.early]].map(([k, v]) => `<div class="flex justify-between gap-4 py-2.5"><dt>${k}</dt><dd class="font-semibold tabular-nums">${nf(v)}</dd></div>`).join('');
  $('mGate').textContent = m.gated ? `${nf(m.gated)} ${m.gated === 1 ? 'visitor' : 'visitors'} reached the email request after 3 free checks.` : 'Nobody has reached the email request after 3 free checks yet.';
}
function drawPeople() {
  $('pFail').hidden = !peopleFail; $('pFail').textContent = peopleFail; $('pCount').textContent = `${people.length === 1000 ? 'Newest 1,000' : nf(people.length)} ${people.length === 1 ? 'person' : 'people'}, ${nf(people.filter(x => x.weekly && !x.unsubscribed_at).length)} on the weekly email`; $('pWeekly').disabled = !people.some(x => x.weekly && !x.unsubscribed_at); $('pAll').disabled = !people.length;
  const from = { gate: 'After 3 checks', popup: 'Pop-up or corner tab', tab: 'Corner tab', early_access: 'Extension early access' };
  $('pRows').innerHTML = people.slice(0, 300).map(x => `<tr><td class="break-words">${esc(x.email)}</td><td class="whitespace-nowrap tabular-nums">${fmt(x.created_at)}</td><td>${from[x.source] || ''}</td><td>${x.unsubscribed_at ? '<span class="text-body">Unsubscribed</span>' : x.weekly ? 'Yes' : '<span class="text-body">No</span>'}</td><td>${x.early_access ? 'Yes' : '<span class="text-body">No</span>'}</td><td class="text-right"><button class="btn" data-person="${esc(x.id)}">Delete</button></td></tr>`).join('') || '<tr><td colspan="6" class="text-body">Nobody has joined yet.</td></tr>';
  document.querySelectorAll('[data-person]').forEach(b => { b.onclick = async () => { if (!confirm('Delete this email address for good?')) return; if (CLOUD) { const { error } = await sb.from('subscribers').delete().eq('id', b.dataset.person); if (error) { $('pFail').hidden = false; $('pFail').textContent = error.message; return; } } people = people.filter(x => x.id !== b.dataset.person); drawPeople(); }; });
}
function savePeople(weekly) {
  const rows = people.filter(x => !weekly || (x.weekly && !x.unsubscribed_at)), site = SITE_URL.replace(/\/+$/, ''), head = ['EMAIL', 'JOINED', 'UNSUBSCRIBE'], body = '\ufeff' + [head.join(','), ...rows.map(x => [x.email, x.created_at, `${site}/#/unsubscribe?t=${x.token}`].map(csvCell).join(','))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' })); a.download = weekly ? 'sadiq-weekly-list.csv' : 'sadiq-all-emails.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('pWeekly').onclick = () => savePeople(true); $('pAll').onclick = () => savePeople(false); $('mTime').onchange = pullMetrics; $('mAgain').onclick = async () => { $('mAgain').disabled = true; await pullMetrics(); $('mAgain').disabled = false; };
/* Links to post, so that apps which hide where a click came from are still counted correctly. */
$('mLinks').innerHTML = ['Instagram', 'WhatsApp', 'LinkedIn', 'Email'].map(k => `<li class="flex items-center justify-between gap-3 py-2"><span class="min-w-0 text-sm"><span class="font-medium">${k}</span><span class="block text-body [overflow-wrap:anywhere]">${esc(SITE_URL.replace(/\/+$/, '').replace('https://', ''))}/?utm_source=${k.toLowerCase()}</span></span><button type="button" class="btn shrink-0" data-tag="${k.toLowerCase()}">Copy</button></li>`).join('');
document.querySelectorAll('[data-tag]').forEach(b => { b.onclick = async () => { try { await navigator.clipboard.writeText(`${SITE_URL.replace(/\/+$/, '')}/?utm_source=${b.dataset.tag}`); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 2000); } catch {} }; });
