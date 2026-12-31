/* =====================================================================
   ADMIN: TEST RESULTS
   Runs the invented test messages through the real checker, in this browser. Nothing is sent to the
   database, so visitor numbers, scans and the email list do not change. The last run is kept on this device.
   ===================================================================== */
const TEST_KEY = 'sadiq.tests.v1'; let testRun = null;
try { testRun = JSON.parse(keep.get(TEST_KEY)); if (!Array.isArray(testRun?.rows)) testRun = null; } catch { testRun = null; }
const testMessages = () => window.SADIQ_DEMO_MESSAGES ? Promise.resolve(window.SADIQ_DEMO_MESSAGES) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'data/test-messages.js'; s.onload = () => ok(window.SADIQ_DEMO_MESSAGES); s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); });
function drawTests() {
  $('tBody').hidden = !testRun; if (!testRun) { $('tSay').textContent = 'Not run on this device yet. It takes about a minute.'; return; }
  const all = testRun.rows, hit = all.filter(x => x[2] === x[3]), fake = all.filter(x => x[2] === 'high'), caught = fake.filter(x => x[3] === 'high'), real = all.filter(x => x[2] === 'low'), alarm = real.filter(x => x[3] === 'high'), passed = all.filter(x => x[2] === 'high' && x[3] === 'low');
  $('tSay').textContent = `Last run on this device: ${fmt(testRun.at)}.`;
  $('tTiles').innerHTML = [['As expected', `${hit.length} of ${all.length}`, share(hit.length, all.length)], ['Scams marked High Risk', `${caught.length} of ${fake.length}`, `${passed.length} came back Verified`], ['Genuine marked Verified', `${real.filter(x => x[3] === 'low').length} of ${real.length}`, `${alarm.length} marked High Risk by mistake`]].map(([k, v, n]) => `<div><span class="text-sm text-body">${k}</span><b>${v}</b><small class="text-sm text-body">${n}</small></div>`).join('');
  const f = $('tShow').value, list = all.filter(x => !f || (f === 'miss' ? x[2] !== x[3] : x[3] === f)), tag = l => `<span class="x-badge bg-${l}-soft text-${l}">${LEVEL[l].t}</span>`;
  $('tRows').innerHTML = list.map(x => `<tr><td class="p-3"><span class="block break-words">${esc(x[0])}</span>${x[1] ? `<span class="mt-1 block text-body [overflow-wrap:anywhere]">From: ${esc(x[1])}</span>` : ''}</td><td class="whitespace-nowrap p-3">${LEVEL[x[2]].t}</td><td class="whitespace-nowrap p-3">${tag(x[3])}</td><td class="p-3 tabular-nums">${x[4]}%</td></tr>`).join('') || '<tr><td colspan="4" class="p-3 text-body">None.</td></tr>';
}
$('tShow').onchange = drawTests;
$('tRun').onclick = async () => {
  $('tRun').disabled = true;
  try {
    const list = await testMessages(), rows = new Array(list.length); let next = 0, done = 0; $('tSay').textContent = `Checking 1 of ${list.length}`;
    await Promise.all(Array.from({ length: 4 }, async () => { while (next < list.length) { const i = next++, [want, , t, s] = list[i], r = await verify(t, s); rows[i] = [t, s, want, r.level, r.score]; $('tSay').textContent = `Checked ${++done} of ${list.length}`; } }));
    testRun = { at: Date.now(), rows }; keep.set(TEST_KEY, JSON.stringify(testRun)); drawTests();
  } catch (e) { console.warn('Sadiq: the test did not finish.', e?.message || e); $('tSay').textContent = 'The test did not finish. Check your connection and try again.'; }
  $('tRun').disabled = false;
};
drawTests();
