/* The Pre-Flight Check: step-by-step checks for work documents.
   Links go only to official pages. t = the step, d = how to do it, a = [label, address]. */
window.SADIQ_WORK = [
  {
    id: 'contracts', tab: 'Contracts & offers', title: 'Contracts and offer letters',
    when: 'Before you sign, resign from another job, or send a passport copy.',
    steps: [
      { t: 'Compare the sender\u2019s address with the company\u2019s real website', d: 'Find the website yourself in a search engine, not from the letter. Read the domain letter by letter. careers-company.com is not company.com.' },
      { t: 'Look the company up in the register', d: 'Check that the exact name and licence number exist and that the licence is active. Free zone companies are listed by their own free zone.', a: ['Verify business licences', 'https://u.ae/en/information-and-services/business/important-digital-services/inquire-about-licences-names-and-activities'] },
      { t: 'For a mainland job, check the offer with MOHRE', d: 'A genuine offer has a reference number. Look it up on the ministry\u2019s own inquiry page.', a: ['MOHRE inquiry page', 'https://inquiry.mohre.gov.ae/'] },
      { t: 'Refuse to pay for the job', d: 'In the UAE the employer pays recruitment costs. A request for a visa, training or processing fee is a strong sign of fraud.', a: ['UAE government advice', 'https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/tips-to-avoid-labour-and-visa-fraud'] },
      { t: 'Check who is signing', d: 'Ask for the name and position of the signatory, then call the company on the number from its own website and ask for that person.' },
      { t: 'Read the final copy again before signing', d: 'Compare the names, amounts, dates and bank details with the version you agreed. Changes are often made in the last copy.' },
    ],
    stop: ['The only contact is a free email account or a WhatsApp number', 'You are asked for money, a card number or an OTP', 'You are told to sign today or lose the job'],
  },
  {
    id: 'cheques', tab: 'Cheques & payments', title: 'Cheques and payment confirmations',
    when: 'Before you release goods, hand over keys or start work.',
    steps: [
      { t: 'Treat a screenshot or receipt as a claim, not as payment', d: 'Images and PDFs are easy to edit. Open your own bank app and look for the money there.' },
      { t: 'Wait until the money has cleared', d: 'A cheque that has been deposited is not yet paid. Ask your bank if the funds are cleared and yours to use.' },
      { t: 'Read the cheque itself', d: 'The amount in words and in numbers must agree. Check the date, the payee name and the signature, and look for changes or different ink.' },
      { t: 'Call the bank that issued it', d: 'Use the bank\u2019s number from the lookup below or from its own website. Never use a number printed on the cheque or in the message.' },
      { t: 'Check that the payer is who you are dealing with', d: 'If a different person or company is paying, ask why in writing before you accept.' },
      { t: 'Never refund an overpayment straight away', d: 'Someone \u201caccidentally\u201d pays too much and asks for the difference. Wait until the first payment has cleared.' },
    ],
    stop: ['You are pressed to release goods before the money clears', 'The bank named on the receipt has never heard of the transfer', 'You are asked to send part of the money on to somebody else'],
    bank: true,
  },
  {
    id: 'invoices', tab: 'Invoices & new IBANs', title: 'Vendor invoices and \u201cupdated bank details\u201d',
    when: 'Every time bank details are new or have changed. This is one of the most common ways companies lose money.',
    steps: [
      { t: 'Stop the payment while you check', d: 'A change of IBAN is a reason to pause, even if the email comes from a person you know. Their mailbox may have been taken over.' },
      { t: 'Call the supplier on a number you already had', d: 'Use the number from an old contract or your own records, never from the new email or invoice. Ask them to read the full IBAN to you.' },
      { t: 'Compare the sender with older emails', d: 'Open an old email from the same supplier and compare the addresses letter by letter. Look at the reply-to address too.' },
      { t: 'Check the IBAN', d: 'A UAE IBAN has 23 characters and starts with AE. The lookup below shows which bank it belongs to. It cannot show who owns the account.' },
      { t: 'Check the invoice itself', d: 'Match it to a purchase order and a delivery. Check the total, the VAT and the tax number (TRN).', a: ['Federal Tax Authority', 'https://tax.gov.ae/'] },
      { t: 'Have a second person approve it', d: 'One person changes the bank details, another approves the payment. Write down who called, when, and the number used.' },
    ],
    stop: ['The email says not to call, or that the person can only be reached by email', 'The account name is not the supplier\u2019s legal name', 'The new account is in a different country with no clear reason'],
    bank: true,
  },
  {
    id: 'files', tab: 'Files & links', title: 'PDFs, attachments and payment links',
    when: 'A daily habit. Ten seconds before you open anything you did not expect.',
    steps: [
      { t: 'Ask: was I expecting this?', d: 'If not, contact the sender another way before you open it. A short call is enough.' },
      { t: 'Read the full sender address', d: 'The name shown can say anything. Click it and read the whole address after the @.' },
      { t: 'Look at where the link really goes', d: 'On a computer, hold the pointer over the link. On a phone, press and hold it. Read the last part before the first single slash.' },
      { t: 'Paste the message or link into Sadiq', d: 'Paste it as text. Do not open it first. Sadiq compares the address with the official one, character by character.', go: 'text' },
      { t: 'Check the file type', d: 'Do not open files ending in .exe, .scr, .js, .iso, .html or .zip that you did not ask for. Never press \u201cEnable content\u201d in an Office file you did not expect.' },
      { t: 'Do not sign in from an attachment', d: 'If a file or page asks for your email password, close it. Type the address of the service yourself and sign in there.' },
    ],
    stop: ['A document asks you to sign in to view it', 'A payment link asks for an OTP to receive money. You never need an OTP to be paid', 'The sender\u2019s name is a colleague, but the address is not your company\u2019s'],
  },
];
