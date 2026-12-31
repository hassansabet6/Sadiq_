/* Puts a small badge beside the sender in Gmail and Outlook on the web.
   It reads the sender's name and address on the page. It reads the email text only when you press the badge
   or the toolbar button, and then opens it in sadiq in your own browser. */
(() => {
  const SITE = 'https://sadiq-uae.vercel.app', GMAIL = location.hostname === 'mail.google.com', ADDRESS = /([^\s<>()\[\],;:"]+@[^\s<>()\[\],;:"]+\.[^\s<>()\[\],;:".]+)/;
  const BODY = GMAIL ? '.a3s' : '[aria-label="Message body"],[id^="UniqueMessageBody"],div[role="document"]';
  const WORDS = { ok: o => [`Matches ${o}`, `This exact address is in the official directory for ${o}. A sender address can still be forged, so press to check the whole email.`], part: o => [`${o} domain`, `The domain belongs to ${o}, but this mailbox is not in the directory. Press to check the whole email.`], bad: o => [`Not ${o}'s address`, `This uses the name of ${o}, but the address is not one of theirs in the directory. Press to check the whole email.`], none: () => ['Check in sadiq', 'This sender is not in the directory. That does not make it fake. Press to check the whole email.'] };
  function read(body, sender) {
    if (!body) return { sender, text: '' }; const seen = new Set(), links = [];
    for (const a of body.querySelectorAll('a[href]')) { const h = a.href; if (/^https?:/i.test(h) && !seen.has(h) && links.length < 20) { seen.add(h); links.push(h.slice(0, 200)); } } // Buttons hide their address, so it is written out.
    const tail = links.length ? '\n\nLinks in this email:\n' + links.join('\n') : ''; return { sender, text: body.innerText.trim().slice(0, 6000 - tail.length) + tail };
  }
  const openCheck = m => window.open(`${SITE}/#/verify?via=extension&s=${encodeURIComponent(m.sender)}&t=${encodeURIComponent(m.text)}`, '_blank', 'noopener');
  function badge(after, name, mail, body, small) {
    const key = `${name}|${mail}`, old = after.nextElementSibling?.classList.contains('sadiq-badge') ? after.nextElementSibling : null; if (old?.dataset.key === key) return; old?.remove();
    const r = window.sadiqMatch(name, mail); if (small && r.state !== 'ok' && r.state !== 'bad') return;
    const [label, help] = WORDS[r.state]((r.org || '').replace(/\s*\(.*\)$/, '')), b = document.createElement(small ? 'span' : 'button'); b.className = `sadiq-badge sadiq-${r.state}${small ? ' sadiq-small' : ''}`; b.dataset.key = key; b.textContent = label; b.title = small ? help.replace(/ Press to.*$/, '').replace(', so press to check the whole email', '') : help;
    if (!small) { b.type = 'button'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); openCheck(read(body(), name && name !== mail ? `${name} <${mail}>` : mail)); }; } after.after(b);
  }
  /* --- Where the sender is written on each site --- */
  function opened() { // Every open message, as { at, name, mail, body }.
    if (GMAIL) return [...document.querySelectorAll('.gD[email]')].map(x => ({ at: x, name: x.getAttribute('name') || x.textContent.trim(), mail: x.getAttribute('email'), body: () => (x.closest('.adn') || x.closest('.gs')?.parentElement || document).querySelector(BODY) }));
    const out = [];
    for (const body of document.querySelectorAll(BODY)) {
      if (body.parentElement.closest(BODY)) continue; let box = body.parentElement, hit = null;
      for (let up = 0; box && up < 12 && !hit; up++, box = box.parentElement) { // The first address above the text is the sender.
        if (box.querySelectorAll(BODY).length > 1 && out.length) break;
        hit = [...box.querySelectorAll('span,button,div')].find(x => !x.closest(BODY) && !x.closest('.sadiq-badge') && !x.children.length && ADDRESS.test(x.textContent) && x.textContent.length < 250 && !/^\s*(?:to|cc|bcc)\b/i.test(x.textContent) && (x.compareDocumentPosition(body) & 4));
      }
      if (!hit || out.some(o => o.at === hit)) continue; const t = hit.textContent.trim(), mail = t.match(ADDRESS)[1]; out.push({ at: hit, name: t.slice(0, t.indexOf(mail)).replace(/[<\[(\s]+$/, '').trim(), mail, body: () => body });
    }
    return out;
  }
  function draw() {
    for (const m of opened()) if (m.mail) badge(m.at, m.name, m.mail, m.body);
    if (GMAIL) for (const x of document.querySelectorAll('tr.zA span[email]')) if (x.getAttribute('email') && !x.querySelector('[email]')) badge(x, x.getAttribute('name') || x.textContent.trim(), x.getAttribute('email'), null, true);
  }
  let wait = 0; new MutationObserver(() => { if (!wait) wait = setTimeout(() => { wait = 0; draw(); }, 400); }).observe(document.body, { childList: true, subtree: true }); draw();
  chrome.runtime.onMessage.addListener((m, from, reply) => {
    if (m !== 'read') return; const picked = String(getSelection()).trim(), list = opened(), x = list.at(-1), sender = x ? (x.name && x.name !== x.mail ? `${x.name} <${x.mail}>` : x.mail) : ''; reply(picked ? { sender, text: picked } : x ? read(x.body(), sender) : read(document.querySelector(BODY), ''));
  });
})();
