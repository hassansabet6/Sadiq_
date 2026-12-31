/* The toolbar button checks the email that is open. The right-click item checks selected text on any page. */
const SITE = 'https://sadiq-uae.vercel.app';
const open = (t = '', s = '') => chrome.tabs.create({ url: `${SITE}/#/verify?via=extension&s=${encodeURIComponent(s)}&t=${encodeURIComponent(t.slice(0, 6000))}` });
chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.create({ id: 'check', title: 'Check in sadiq', contexts: ['selection'] }));
chrome.contextMenus.onClicked.addListener(x => open(x.selectionText || ''));
chrome.action.onClicked.addListener(async tab => { try { const m = await chrome.tabs.sendMessage(tab.id, 'read'); open(m?.text, m?.sender); } catch { open(); } });
