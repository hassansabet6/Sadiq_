/* =====================================================================
   SOFT NOTE  (shown beside a result, never scored)
   Finds a message that asks the reader for an OTP, PIN, password or card
   details. Advice such as "never share your OTP" does not count.
   ===================================================================== */
const secretAsk = (() => {
  const AR = s => s.replace(/[\u064B-\u065F\u0640]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627');
  const flat = s => AR(s.normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u00AD\uFEFF]/g, '').replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase()).replace(/\b[o0][\s.\-_]?t[\s.\-_]?p\b/g, 'otp').replace(/\s+/g, ' ').trim();
  const SECRETS = [
    ['a one-time code (OTP)', /\botps?\b|\bone[- ]?time (?:pass ?(?:code|word)|pin|code)\b|\b(?:verification|security|activation|authori[sz]ation|confirmation|login|access|sms|whatsapp|(?:4|5|6|8|four|five|six|eight)[- ]digit) (?:code|number|pin)\b|\bpass ?codes?\b|\bcodes? (?:that |which )?(?:you|u) (?:just |have |will |already )*(?:got|get|receive|received)\b|\bcodes? (?:that |which )?(?:we|i) (?:just |have |will )*(?:send|sent|text|texted)\b|\bcodes? (?:just )?sent to (?:you|your)\b|رمز (?:التحقق|التاكيد|التفعيل|الامان|المرور)|كود (?:التحقق|التفعيل)|الرمز/],
    ['a PIN', /\bpins?\b(?! ?code \d{6})|الرقم السري|الرمز السري/],
    ['card details', /\b(?:card|visa|mastercard) ?(?:numbers?|no\b|details?|info(?:rmation)?|data|digits)(?! ?(?:ending|ends|xx|\*))|\b(?:cvv2?|cvc2?)\b|\b(?:photo|picture|pic|image|copy|scan|both sides|front and back)s?\b.{0,30}\b(?:bank|credit|debit|atm|visa) card\b|\bdigits (?:on|of|from) (?:your|the) (?:\w+ )?card\b|\bpayment details\b|(?:رقم|بيانات|تفاصيل|معلومات) (?:ال)?بطاق(?:ة|تك|تكم)/],
    ['a password', /\bpass ?words?\b|\b(?:login|log-in|sign-in|online banking|internet banking|uae pass|account) (?:details|credentials|id and password|username)\b|كلمة (?:المرور|السر|مرورك)/],
  ];
  const GIVE = "revert|(?:reply|respond|send|shar|provid|giv|submitt|forward)ing|help (?:us|me)|(?:have|keep)(?= (?:your|the)\\b)|dictate|drop|reply|respond|send|resend|share|provide|give|tell|submit|forward|supply|text|read (?:out|me|us)|whatsapp|disclose|message (?:me|us)|email (?:me|us)|let (?:me|us) (?:know|have)", FILL = '(?:enter|confirm|verify|updat|fill|typ|submitt|validat|insert|complet)ing|use|put|enter|re-?enter|confirm|verify|update|fill|input|type|key in|validate|insert|complete';
  const NEED = /\b(?:we|i|our (?:team|agent|officer|staff)|agent|officer) (?:will |just |only |also |still )*(?:need|require|want)s?\b|\bwhat(?:'s| is) (?:your|the)\b|\b(?:is|are) (?:needed|required)\b|\b(?:need|required?) (?:your|the)\b|\b(?:asked|prompted) (?:for|to)\b|\b(?:with|using) your\b/;
  const GIVES = new RegExp(`\\b(?:${GIVE})\\b`), FILLS = new RegExp(`\\b(?:${FILL})\\b`), AR_ASK = /(?:ارسل|ارسال|شارك|مشاركة|زودنا|تزويد|ادخل|ادخال|اكد|تاكيد|اعطنا|اعطني|اكتب|كتابة|الرد|رد ب|تحديث|حدث)/;
  /* Removes warnings, so that only what the message really asks for is left. A comma, "and", "then" or "but" ends a warning. */
  const WARNING = new RegExp(`(?:\\b(?:never|not|cannot|nobody|no one|avoid|without|refrain from|stop)\\b|n't\\b|\\bdont\\b)(?! (?:hesitate|delay|wait|ignore|forget|fail|miss|worry|only|be late))(?:(?!\\b(?:and|then|but|just|please|instead)\\b)[^,;:]){0,45}?\\b(?:${GIVE}|${FILL}|ask|need|require|want|request|disclos|shar|giv|send|reveal|pass on|call)(?:ing|ed|s)?\\b(?:(?!\\b(?:and|then|but|instead|except|unless|other than|only)\\b)[^,;:])*`, 'g');
  const AR_WARNING = /(?:^|[\s،])(?:و|ف)?(?:لا|لن|عدم|تجنب|ابدا)\s(?:[^\s،,]+\s){0,2}?[^\s،,]*(?:ترسل|ارسال|تشارك|مشاركة|تعط|اعطاء|تدخل|ادخال|نطلب|يطلب|طلب|تكشف|افصاح|تفصح)[^،,]*/g;
  function asks(text) {
    let unsure = ''; const found = new Map(), hit = (what, s) => found.set(what, [...(found.get(what) || []), s]);
    const parts = [...text.matchAll(/[^\n.!?؟;]+(?:[.!?؟;](?!\s|$)[^\n.!?؟;]*)*/g)].map(x => ({ at: x.index, end: x.index + x[0].length, all: flat(x[0]) })).filter(x => x.all);
    const strip = s => s.replace(WARNING, ' ').replace(AR_WARNING, ' '); let last = null;
    for (const p of parts) {
      /* A link can contain words like "verify" or "otp", so links are left out. */
      const s = strip(p.all.replace(/(?:https?:\/\/|www\.)\S+/g, ' ')), named = SECRETS.filter(x => x[1].test(s)), gives = GIVES.test(s) || NEED.test(s), fills = FILLS.test(s), ar = AR_ASK.test(s);
      /* "Do not share your OTP with anyone except our officer" is a request, not advice. */
      if (/\b(?:except|other than|unless)\b/.test(s) && s !== p.all) SECRETS.filter(x => x[1].test(p.all) && !x[1].test(s)).forEach(x => hit(x[0], p));
      for (const [what, re] of named) {
        /* "Enter OTP 482913 to pay" hands a code over. It does not ask for one. */
        const handed = /OTP|PIN/.test(what) && /(?<!\d)\d{4,8}(?!\d)/.test(s) && !/\b(?:reply|respond|send|forward|share|tell|give|read)\b[^,]*\b(?:to (?:us|me|this)|us|me|back)\b/.test(s);
        const offer = /\bwe(?:'ve| have| will|'ll| just)?(?: just)? (?:sen[dt]|share|provide|text)\b|\b(?:has|have|was|will be) (?:been )?sent\b/.test(s) && !/\b(?:reply|respond|enter|share|forward|give|tell|submit|confirm|provide|send (?:it|us|me|the|back|your))\b/.test(s);
        if (!handed && !offer && (gives || fills || ar || re.test(s) && /^(?:your |the |full )?(?:otp|pin|cvv|cvc|card number|password)\s*[:=]\s*_*\s*$/.test(s))) hit(what, p);
        else if (!handed && !offer) unsure ||= what;
      }
      /* "We sent you an OTP. Reply with it now." */
      if (!named.length && last && /\b(?:reply|respond|send|share|give|tell|forward|submit|enter|provide|text|read)\b[^,]{0,25}\b(?:it|them|code|number|digits)\b/.test(s)) hit(last, p);
      /* A warning that still points the secret at "us" or "our agent" is not trusted. */
      if (!named.length && SECRETS.some(x => x[1].test(p.all)) && /\b(?:to|with) (?:us|me|our|this)\b/.test(p.all)) unsure ||= SECRETS.find(x => x[1].test(p.all))[0];
      const m = SECRETS.find(x => x[1].test(p.all)); last = m ? m[0] : null;
    }
    return [...found.keys()];
  }
  return asks;
})();
function secretNote(r) {
  const xs = secretAsk(r.m.body || r.text); if (!xs.length) return '';
  const what = xs.length < 2 ? xs[0] : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1), it = r.file ? 'file' : 'message';
  return `This ${it} asks for ${what}. That contributes to it being high risk, even if the address matches.`;
}
