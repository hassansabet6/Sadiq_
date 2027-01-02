/* =====================================================================
   OFFICIAL DIRECTORY PAGE  (category filter, search and expandable cards)
   ===================================================================== */
const DIR_GROUPS = [['banks', 'Banks & Finance'], ['government', 'Government'], ['telecom', 'Telecom & Utilities'], ['travel', 'Couriers, Travel & Brands'], ['tech', 'B2B & Tech']];
let dirGroup = ''; const dirWide = new Set(), DIR_FIRST = 6;
/* Entries from the database have no group of their own, so it is worked out from their category. */
function dirGroupOf(r) {
  if (r.group) return r.group; const c = (r.category || '').toLowerCase();
  return /bank|financ|regulator|exchange|insur|payment/.test(c) ? 'banks' : /telecom|utilit|energy/.test(c) ? 'telecom' : /courier|postal|airline|airport|travel|shop|deliver/.test(c) ? 'travel' : /government|police|health|transport/.test(c) ? 'government' : 'tech';
}
const initials = s => { const cap = shortName(s).match(/^[A-Z]{2,5}$/) || shortName(s).match(/^[A-Z]{3,5}(?= )/) || s.match(/\(([A-Z]{2,5})\)/); if (cap) return cap[1] || cap[0]; const w = shortName(s).replace(/[^\p{L}\p{N}& ]/gu, '').split(/\s+/).filter(x => !/^(?:of|the|and|&)$/i.test(x)); return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0]).toUpperCase(); };
const xOf = r => (window.SADIQ_HANDLES || []).filter(h => r.officialDomains.some(d => bareHost(d) === h.domain)).map(h => h.handle);
function dirCard(r, open) {
  const list = (xs, none) => { if (!xs.length) return `<span class="text-body">${none}</span>`; const li = x => `<li>${esc(x)}</li>`; return `<ul>${xs.slice(0, 5).map(li).join('')}</ul>${xs.length > 5 ? `<details class="mt-1"><summary class="link cursor-pointer">${xs.length - 5} more</summary><ul class="mt-1">${xs.slice(5).map(li).join('')}</ul></details>` : ''}`; };
  const main = r.officialDomains.filter(d => !(d.startsWith('www.') && r.officialDomains.includes(d.slice(4)))), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const mails = r.officialEmails.length ? list(r.officialEmails, '') : `<span class="text-body">No exact mailbox is publicly confirmed. Check that the address ends with <span class="text-ink font-medium">@${esc(bareHost(main[0]))}</span>, then confirm it with them.</span>`;
  return `<details class="x-org" ${open ? 'open' : ''}><summary><span class="x-mark${initials(r.entity).length > 3 ? ' long' : ''}" aria-hidden="true">${esc(initials(r.entity))}</span><span class="min-w-0"><span class="block font-semibold break-words">${esc(r.entity)}</span><span class="block text-sm text-body break-words">${esc(bareHost(main[0]))}</span></span><i data-lucide="chevron-right" class="i chev"></i></summary><dl>
    ${row(main.length > 1 ? 'Official domains' : 'Official domain', list(main, 'None on file'))}${row('Email', mails)}${row('SMS sender', r.smsSenders?.length ? list(r.smsSenders, '') : '<span class="text-body">Not published. An SMS sender name can be copied, so it is never proof.</span>')}${row('Phone', list(r.officialPhones, 'None confirmed'))}${xOf(r).length ? row('X account', list(xOf(r).map(h => '@' + h), '')) : ''}
    ${row('Source', `${r.sourceUrl ? `<a class="link" href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(new URL(r.sourceUrl).hostname.replace(/^www\./, ''))}</a>` : '<span class="text-body">No link</span>'}<span class="mt-1 block text-body">${r.confirmed === 'domain' ? 'Official domain confirmed only. ' : ''}${r.lastVerified ? 'Last checked ' + showDate(new Date(r.lastVerified)) + '.' : ''}${r.alsoListed ? ' Also named by the UAE Central Bank' + (r.alsoListed.length > 1 ? ' and Dubai Land Department' : '') + '.' : ''}</span>`)}</dl></details>`;
}
function dirHits(q) {
  const rows = onFileRows().sort((a, b) => a.entity.localeCompare(b.entity)), qd = q.replace(/[\s()-]/g, '');
  /* An address is matched from its first character, never loosely: a fake must not bring up the organisation it copies. */
  const addr = /[.@\/]/.test(q) ? q.replace(/^https?:\/\//, '').replace(/[\/?#].*$/, '') : '', hint = r => HINTS[bareHost(r.officialDomains[0])];
  return { addr, rows, hit: !q ? rows : rows.filter(r => (addr ? [...r.officialDomains, ...r.officialEmails, ...r.officialDomains.map(d => '@' + d), ...xOf(r).map(h => '@' + h)].some(x => x.toLowerCase().startsWith(addr)) : [r.entity, r.category, ...r.officialDomains, ...r.officialEmails, hint(r)?.full?.join(' ')].join(' ').toLowerCase().includes(q) || hint(r)?.re.test(q)) || (/^\+?\d{3,}$/.test(qd) && r.officialPhones.some(p => digits(p).includes(digits(qd))))) };
}
function drawDirectory() {
  const q = $('dirFind').value.trim().toLowerCase(), { addr, rows, hit } = dirHits(q), count = g => hit.filter(r => dirGroupOf(r) === g).length;
  $('dirCats').innerHTML = [['', 'All'], ...DIR_GROUPS].map(([k, t]) => `<button type="button" class="x-pill" data-dir="${k}" aria-pressed="${dirGroup === k}">${esc(t)} <small>${k ? count(k) : hit.length}</small></button>`).join('');
  document.querySelectorAll('[data-dir]').forEach(b => { b.onclick = () => { dirGroup = b.dataset.dir; drawDirectory(); document.querySelector(`[data-dir="${dirGroup}"]`)?.focus(); }; });
  const show = hit.filter(r => !dirGroup || dirGroupOf(r) === dirGroup);
  $('dirCount').textContent = show.length === rows.length ? `${rows.length} organisations` : `${show.length} of ${rows.length} organisations`;
  $('dirBody').innerHTML = !show.length ? `<p class="card p-5 text-body">${addr ? 'That exact address is not in the directory. Check with the organisation directly before you trust it.' : 'Nothing on file matches that. It may still be genuine, so check with the organisation directly.'}</p>`
    : DIR_GROUPS.map(([k, t]) => { const xs = show.filter(r => dirGroupOf(r) === k); if (!xs.length) return ''; const all = q || dirGroup || dirWide.has(k), part = all ? xs : xs.slice(0, DIR_FIRST);
      return `<section class="mt-10" aria-label="${esc(t)}"><h2 class="text-xl font-semibold">${esc(t)} <span class="text-sm font-normal text-body tabular-nums">${xs.length}</span></h2><div class="x-grid mt-4">${part.map(r => dirCard(r, show.length === 1)).join('')}</div>${part.length < xs.length ? `<button type="button" class="btn mt-4" data-wide="${k}">Show all ${xs.length}</button>` : ''}</section>`; }).join('');
  document.querySelectorAll('[data-wide]').forEach(b => { b.onclick = () => { dirWide.add(b.dataset.wide); drawDirectory(); }; }); icons();
}
$('dirFind').oninput = drawDirectory;
