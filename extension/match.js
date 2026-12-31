/* Compares one sender with the official directory. Works offline and sends nothing anywhere.
   ok   the exact address is on file            part  the domain is on file, this mailbox is not
   bad  it uses an organisation's name or web name from an address that is not theirs     none  not in the directory */
(() => {
  const within = (h, d) => h === d || h.endsWith('.' + d), L = window.SADIQ_LISTS;
  const base = d => d.replace(/^www\./, ''), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ORGS = window.SADIQ_REGISTRY.map(r => {
    const domains = [...new Set(r.officialDomains.map(base))], h = window.SADIQ_HINTS[domains[0]] || {};
    return { name: r.entity, domains, mails: new Set(r.officialEmails.map(x => x.toLowerCase())), owned: [...new Set([...domains, ...r.officialEmails.map(x => x.split('@')[1].toLowerCase())])].filter(d => !L.open.includes(d)),
      re: h.re || new RegExp('(?:^|[^\\p{L}\\p{N}])' + esc(r.entity) + '(?![\\p{L}\\p{N}])', 'iu'), long: h.long || [], common: !!h.common };
  });
  const root = h => { const p = h.split('.'); return p.slice(p.length > 2 && /^(?:gov|co|com|net|org|ac|sch|mil|edu)$/.test(p.at(-2)) && p.at(-1).length === 2 ? -3 : -2).join('.'); };
  window.sadiqMatch = (name, address) => {
    const a = String(address || '').trim().toLowerCase(), host = a.split('@').pop(); if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(a)) return { state: 'none' };
    const exact = ORGS.find(o => o.mails.has(a)); if (exact) return { state: 'ok', org: exact.name };
    const owner = ORGS.find(o => o.owned.some(d => within(host, d))); if (owner) return { state: 'part', org: owner.name };
    if (L.genuine.includes(host) || L.genuine.includes(root(host)) || within(host, 'gov.ae')) return { state: 'none' };
    const said = String(name || '').includes('@') ? null : ORGS.find(o => o.re.test(name || '')); if (said) return { state: said.common ? 'none' : 'bad', org: said.name };
    const squash = root(host).replace(/[^a-z0-9]/g, ''), copy = L.open.includes(root(host)) ? null : ORGS.find(o => o.long.some(w => squash.includes(w))); if (copy) return { state: 'bad', org: copy.name };
    return { state: 'none' };
  };
})();
