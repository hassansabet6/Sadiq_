/* Demo tools. Loaded only by tools/demo/start.mjs, and refuses to run anywhere except this computer. */
(() => {
  if (!LOCAL || CLOUD) return;
  /* --- Invented dashboard numbers, always the same --- */
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, split = (total, xs) => { const all = xs.reduce((a, x) => a + x[1], 0); return xs.map(([k, w]) => [k, Math.round(total * w / all)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); };
  window.SADIQ_DEMO_METRICS = days => {
    seed = 7; const n = days || 90, base = new Date(dubaiToday() + 'T00:00:00Z'), daily = []; for (let i = n - 1; i >= 0; i--) { const v = Math.round(12 + (n - i) * .5 + rnd() * 22); daily.push({ day: new Date(base - i * DAY).toISOString().slice(0, 10), visitors: v, checks: Math.round(v * (.8 + rnd())) }); }
    const seen = daily.reduce((a, x) => a + x.visitors, 0), visitors = Math.round(seen * .72), visits = Math.round(seen * 1.12), checks = daily.reduce((a, x) => a + x.checks, 0), joined = Math.round(visitors * .064);
    return { since: new Date(base - n * DAY).toISOString(), visitors, visits, checks, checkers: Math.round(visitors * .48), gated: Math.round(visitors * .11), joined, list_new: joined + 1, list_weekly: Math.round(joined * .6), daily,
      sources: split(visits, [['Instagram', 34], ['Direct or unknown', 29], ['WhatsApp', 17], ['Google', 11], ['LinkedIn', 7], ['Email', 2]]), countries: split(visitors, [['AE', 78], ['SA', 7], ['IN', 5], ['GB', 4], ['EG', 3], ['', 3]]), cities: split(visitors, [['Dubai, AE', 44], ['Sharjah, AE', 18], ['Abu Dhabi, AE', 15], ['Riyadh, SA', 6], ['', 17]]),
      devices: split(visitors, [['Phone', 71], ['Computer', 26], ['Tablet', 3]]), systems: split(visitors, [['iOS', 43], ['Android', 29], ['Windows', 17], ['macOS', 10], ['Linux', 1]]), browsers: split(visitors, [['Safari', 36], ['Chrome', 38], ['Instagram app', 15], ['Edge', 7], ['Samsung Internet', 4]]), pages: split(Math.round(visitors * 1.7), [['home', 50], ['verify', 27], ['directory', 11], ['work', 8], ['shortcut', 4]]),
      shortcut: { added: 41, early: 19, uses: 88, active7: 12, active30: 27 } };
  };
  window.SADIQ_DEMO_PEOPLE = Array.from({ length: 24 }, (_, i) => ({ id: 'demo' + i, email: `person${i + 1}@example.com`, created_at: new Date(Date.now() - i * 7.3e6 - 6e5).toISOString(), source: ['gate', 'popup', 'early_access', 'gate'][i % 4], weekly: i % 4 !== 2 && i % 5 !== 0, early_access: i % 4 === 2, unsubscribed_at: i === 9 ? new Date().toISOString() : null, token: '00000000-0000-4000-8000-000000000000' }));

  /* --- Test panel --- */
  const box = document.createElement('section'); box.className = 'card p-5'; box.style.cssText = 'position:fixed;left:1rem;bottom:1rem;z-index:60;width:min(26rem,calc(100vw - 2rem));max-height:60vh;overflow:auto;box-shadow:0 12px 32px #0f172a33';
  box.innerHTML = `<h2 class="font-semibold">Demo tools <span class="font-normal text-body">(this computer only)</span></h2><div class="mt-3 flex flex-wrap gap-2"><button class="btn" id="dRun">Run all ${SADIQ_DEMO_MESSAGES.length} messages</button><button class="btn" id="dOne">Load one</button><button class="btn" id="dReset">Reset free checks</button><button class="btn" id="dHide">Hide</button></div><p id="dSay" class="mt-3 text-sm text-body">The messages are checked with real domain lookups, so results can change if a real domain changes.</p><ul id="dList" class="mt-2 text-sm"></ul>`; document.body.append(box);
  document.getElementById('dHide').onclick = () => box.remove(); let at = 0;
  document.getElementById('dReset').onclick = () => { ['sadiq.checks', 'sadiq.member', 'sadiq.list', 'sadiq.pop', 'sadiq.tab'].forEach(k => localStorage.removeItem(k)); drawFree(); drawTab(); document.getElementById('dSay').textContent = 'You now have 3 free checks again, and the pop-up and corner tab are back.'; };
  document.getElementById('dOne').onclick = () => { const [want, , t, s] = SADIQ_DEMO_MESSAGES[at++ % SADIQ_DEMO_MESSAGES.length]; go('verify'); $('reset').onclick(); setTab('text'); $('msg').value = t; $('sender').value = s; document.getElementById('dSay').textContent = `Message ${(at - 1) % SADIQ_DEMO_MESSAGES.length + 1}. Expected: ${LEVEL[want].t}. Press Verify.`; };
  document.getElementById('dRun').onclick = async e => {
    e.target.disabled = true; let good = 0; const miss = [];
    for (const [i, [want, , t, s, note]] of SADIQ_DEMO_MESSAGES.entries()) { document.getElementById('dSay').textContent = `Checking ${i + 1} of ${SADIQ_DEMO_MESSAGES.length}`; const r = await verify(t, s); if (r.level === want && (note === undefined || !!secretNote(r) === !!note)) good++; else miss.push(`Expected ${LEVEL[want].t}, got ${LEVEL[r.level].t} (${r.score}%): ${t.slice(0, 90)}`); }
    document.getElementById('dSay').textContent = `${good} of ${SADIQ_DEMO_MESSAGES.length} gave the expected result.`; document.getElementById('dList').innerHTML = miss.map(x => `<li class="border-t border-line py-2 break-words">${esc(x)}</li>`).join(''); e.target.disabled = false;
  };
})();
