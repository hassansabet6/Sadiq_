/* =====================================================================
   WORK CHECKS PAGE  (the Pre-Flight Check, plus the bank and IBAN lookup)
   ===================================================================== */
let workNow = SADIQ_WORK[0].id; const workDone = {};
function drawWork() {
  const w = SADIQ_WORK.find(x => x.id === workNow), done = workDone[w.id] ||= new Set();
  $('workTabs').innerHTML = SADIQ_WORK.map(x => `<button type="button" class="x-pill" role="tab" id="wt-${x.id}" aria-controls="workPanel" aria-selected="${x.id === workNow}" tabindex="${x.id === workNow ? 0 : -1}">${esc(x.tab)}</button>`).join('');
  $('workPanel').setAttribute('aria-labelledby', 'wt-' + w.id);
  $('workPanel').innerHTML = `<div class="card p-5 sm:p-6"><h2 class="text-xl font-semibold">${esc(w.title)}</h2><p class="mt-1 text-body">${esc(w.when)}</p>
    <div class="mt-5 flex items-center gap-4"><div class="x-bar flex-1"><i id="workBar"></i></div><p class="text-sm text-body tabular-nums" id="workCount" role="status"></p></div>
    <ol class="mt-3">${w.steps.map((s, i) => `<li class="x-step"><input type="checkbox" id="ws${i}" ${done.has(i) ? 'checked' : ''}><div class="min-w-0"><label for="ws${i}">${i + 1}. ${esc(s.t)}</label><p class="mt-1 text-sm text-body">${esc(s.d)}</p>${s.a ? `<a class="link mt-2 inline-block text-sm" href="${esc(s.a[1])}" target="_blank" rel="noopener noreferrer">${esc(s.a[0])}</a>` : ''}${s.go ? '<a class="link mt-2 inline-block text-sm" href="#/verify" data-work-go="text">Open SadiqText</a>' : ''}</div></li>`).join('')}</ol>
    <p class="mt-5 rounded-md bg-low-soft p-4 text-low" id="workAll" hidden>All steps are done. If anything still feels wrong, call the other side on a number you already trust before you go on.</p>
    <div class="mt-5 flex flex-wrap gap-3"><a class="btn-primary min-h-11 text-sm" href="#/verify" data-work-go="${w.id === 'files' ? 'text' : 'file'}">${w.id === 'files' ? 'Check a message or link' : 'Check the document in Sadiq'}</a><button type="button" class="btn" id="workReset">Start again</button></div></div>
    <aside class="min-w-0"><section class="card p-5"><h3 class="font-semibold text-high">Do not go ahead if</h3><ul class="mt-3 space-y-2.5 text-sm">${w.stop.map(x => `<li class="flex gap-3"><i data-lucide="circle-x" class="i mt-0.5 text-high"></i><span>${esc(x)}</span></li>`).join('')}</ul></section>
    ${w.bank ? `<section class="card mt-6 p-5"><h3 class="font-semibold">Bank lookup</h3><label class="lab mt-3" for="workIban">Check an IBAN</label><input id="workIban" class="field" autocomplete="off" spellcheck="false" maxlength="40" placeholder="AE00 0000 0000 0000 0000 000"><p id="workIbanOut" class="mt-2 text-sm" role="status"></p>
      <label class="lab mt-4" for="workBank">Find a bank\u2019s official contacts</label><select id="workBank" class="field"><option value="">Choose a bank</option>${ENTITIES.filter(e => e.bank).sort((a, b) => a.name.localeCompare(b.name)).map(e => `<option value="${esc(e.name)}">${esc(e.name)}</option>`).join('')}</select><div id="workBankOut" class="mt-3 text-sm"></div><p class="mt-3 text-sm text-body">What you type here stays in this browser.</p></section>` : ''}</aside>`;
  const count = () => { $('workBar').style.width = done.size / w.steps.length * 100 + '%'; $('workCount').textContent = `${done.size} of ${w.steps.length} done`; $('workAll').hidden = done.size < w.steps.length; document.querySelectorAll('.x-step').forEach((x, i) => x.classList.toggle('done', done.has(i))); };
  w.steps.forEach((s, i) => { $('ws' + i).onchange = e => { e.target.checked ? done.add(i) : done.delete(i); count(); }; }); count();
  $('workReset').onclick = () => { done.clear(); drawWork(); };
  document.querySelectorAll('[data-work-go]').forEach(a => { a.onclick = () => setTab(a.dataset.workGo); });
  SADIQ_WORK.forEach((x, i) => { const b = $('wt-' + x.id), to = n => { workNow = SADIQ_WORK[(n + SADIQ_WORK.length) % SADIQ_WORK.length].id; drawWork(); $('wt-' + workNow).focus(); }; b.onclick = () => to(i); b.onkeydown = e => { if (e.key === 'ArrowRight') to(i + 1); if (e.key === 'ArrowLeft') to(i - 1); }; });
  if (w.bank) { $('workIban').oninput = () => { const [t, c] = readIban($('workIban').value); $('workIbanOut').textContent = t; $('workIbanOut').className = 'mt-2 text-sm ' + c; };
    $('workBank').onchange = () => { const e = ENTITIES.find(x => x.name === $('workBank').value), r = (k, v) => v ? `<p class="mt-1.5 break-words"><span class="text-body">${k}</span> <span class="font-medium">${v}</span></p>` : ''; $('workBankOut').innerHTML = e ? r('Website', esc(e.domains.join(', '))) + (r('Phone', esc(e.phones.slice(0, 3).join(', '))) || '<p class="mt-1.5 text-body">No phone number is confirmed yet. Use the number on the bank\u2019s own website.</p>') + r('Email', esc(e.mail.slice(0, 2).join(', '))) + (e.source ? `<a class="link mt-2 inline-block" href="${esc(e.source)}" target="_blank" rel="noopener noreferrer">Open the source page</a>` : '') : ''; }; }
  icons();
}
/* Format, check digits and bank code only. Nobody but the bank can say who owns an account. */
function readIban(v) {
  const n = v.replace(/[^a-z0-9]/gi, '').toUpperCase(); if (!n) return ['', ''];
  if (!n.startsWith('AE')) return [n.length < 2 ? '' : 'This is not a UAE IBAN. UAE IBANs start with AE.', 'text-med'];
  if (n.length < 23) return [`${n.length} of 23 characters.`, 'text-body']; if (n.length > 23) return [`This has ${n.length} characters. A UAE IBAN has exactly 23.`, 'text-high'];
  if (!/^AE\d{21}$/.test(n) || !mod97(n)) return ['The check digits are wrong, so this IBAN cannot exist. Ask for it again by phone.', 'text-high'];
  const host = IBAN_BANKS[n.slice(4, 7)], bank = host && ENTITIES.find(e => e.domains.includes(host))?.name;
  return [(bank ? `The format is valid and the bank is ${bank}.` : `The format is valid. Bank code ${n.slice(4, 7)} is not in Sadiq\u2019s short list, so ask the supplier which bank it is.`) + ' This does not show who owns the account, so call the supplier to confirm it.', 'text-low'];
}
