/* All examples are synthetic. No entry rules or private documents are sent to a server. */
const Clauseglass = (() => {
  const corpus = {
    appearance: [
      'Finalists must appear in person at the ceremony.', 'Attendance on site is optional for winners.',
      'All shortlisted entrants will present in person to the judges.', 'Attendance at the awards gala is required.',
      'Guests are invited to attend the ceremony.', 'The award reception will be held in the city hall.',
      'Travel to the venue is not required.', 'Finalists may join the ceremony remotely.',
      'The jury presentation takes place online.', 'The shortlisted participants must travel to the final.',
      'Winners must attend the live screening in person.', 'Recipients do not have to attend the award ceremony.'
    ],
    fee: [
      'There is no entry fee.', 'No payment is required to enter.', 'A processing fee is payable at submission.',
      'The cost is waived for students.', 'Free entry for every applicant.', 'Applicants pay a non-refundable fee.',
      'A paid subscription is required to take part.', 'Entry costs twenty euros per project.',
      'A registration charge applies for each entry.', 'There are no submission charges.'
    ],
    authorship: [
      'AI-generated content is prohibited.', 'Generative AI may be used with disclosure.',
      'Only work written entirely by a human author is eligible.', 'Participants must disclose the use of AI tools.',
      'Computer generated images are accepted.', 'Artificial intelligence assistance is permitted.',
      'AI assistance must be credited in the submission.', 'Machine generated work is ineligible.'
    ],
    followup: [
      'Winning entrants must create a second short film.', 'Finalists must revise their winning entries.',
      'Winning teams are required to prepare a new promotional trailer.', 'Authors must deliver a revised version.',
      'The winner will be asked to produce an additional illustration.', 'Recipients must edit the work after selection.',
      'Selected artists shall create three new promotional images.', 'Shortlisted creators are required to film a new interview.'
    ],
    publication: [
      'The organizer may publish the submitted work.', 'We may exhibit selected works in a touring exhibition.',
      'The sponsor may reproduce the winning image in its catalogue.', 'The publisher may edit the winning text for print.',
      'The organizer may adapt entries for its social media channels.', 'The host may display the original submission online.',
      'The festival may screen a winning film for one year.', 'Organizers may prepare a trailer from submitted material.'
    ],
    prize: [
      'First prize is a cash payment.', 'The winner receives a cash award.', 'The top three receive cash prizes.',
      'Winners receive only gift cards.', 'The only prize is a voucher.', 'Finalists receive certificates.',
      'The grand prize includes a cash award and a medal.', 'Honourable mentions receive merchandise only.'
    ]
  };
  const labels = {appearance:'Attendance',fee:'Entry cost',authorship:'AI and authorship',followup:'Additional work',publication:'Organizer use',prize:'Prize'};
  const stop = new Set('a an the is are at for of to on in be by and as with will'.split(' '));
  function tokens(s) {
    return (s.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>!stop.has(w)).map(w=>w.length>5?w.replace(/(?:ing|ed|s)$/,''):w);
  }
  const vocab = new Set(), counts = {}, totals = {};
  for (const [c, sentences] of Object.entries(corpus)) {
    counts[c] = new Map(); totals[c]=0;
    for(const s of sentences) for(const w of tokens(s)) {
      counts[c].set(w,(counts[c].get(w)||0)+1); totals[c]++; vocab.add(w);
    }
  }
  function classify(s) {
    const words=tokens(s).filter(w=>vocab.has(w));
    if(words.length<2) return 'unknown';
    const ranked=Object.keys(corpus).map(c=>{
      const score=words.reduce((sum,w)=>sum+Math.log(((counts[c].get(w)||0)+0.35)/(totals[c]+0.35*vocab.size)),0);
      return [c,score];
    }).sort((a,b)=>b[1]-a[1]);
    return ranked[0][1]-ranked[1][1]<0.65?'unknown':ranked[0][0];
  }
  function judge(text) {
    const topic=classify(text), s=text.toLowerCase();
    const row=(kind,note)=>({topic,kind,note,text});
    const required=/\b(must|shall|required|mandatory|compulsory)\b/.test(s);
    const optional=/\b(optional|invited|not required|not mandatory|need not|do not have to|no obligation)\b/.test(s);
    if(/\b(except|unless|provided that|only if|subject to|but|however|whereas)\b/.test(s)||s.includes(';'))return row('review','An exception or second clause can change who this applies to.');
    if(topic==='appearance') {
      if(/\b(no (?:remote|online|virtual)|(?:remote|online|virtual).{0,25}(?:not available|not permitted|cannot))\b/.test(s))return row('review','A remote option may be unavailable. Check the participation instructions.');
      if(optional || /\b(remote(?:ly)?|online|virtual)\b/.test(s))return row('compatible','This sentence offers remote participation or makes attendance optional.');
      if(required && /\b(in person|on[ -]?site|travel|venue|ceremony|gala|screening)\b/.test(s))return row('conflict','The entrant has an attendance or travel obligation.');
      return row('review','An event listing alone does not establish compulsory attendance.');
    }
    if(topic==='fee') {
      if(/\b(no (?:entry |submission |processing )?(?:fee|charges?|payment)|free (?:to enter|entry)|(?:entry|registration) is free|fee is waived|without charge)\b/.test(s))return row('compatible','The text identifies a free route. Check its scope.');
      if(/\b(paid subscription|must pay|payable|non-refundable|costs|charge applies)\b/.test(s))return row('conflict','The stated route calls for payment.');
    }
    if(topic==='authorship') {
      if(/\b(not (?:prohibited|forbidden)|no prohibition)\b/.test(s))return row('review','The sentence negates a restriction. Check its exact scope.');
      if(/\b(prohibited|forbidden|ineligible|not permitted|not allowed|entirely by a human|may not)\b/.test(s))return row('conflict','The restriction conflicts with AI-assisted creation.');
      if(/\b(disclos\w*|credit\w*|permitted|accepted|allowed|may be used)\b/.test(s))return row('compatible','AI assistance is addressed. Follow any disclosure requirements.');
    }
    if(topic==='publication'&&/\b(organizers?|organisers?|host|publisher|festival|sponsor|we)\b/.test(s))return row('review','The organizer is the actor. Inspect the license, exclusivity and duration.');
    if(topic==='followup'&&required&&!optional&&/\b(entrants?|winners?|finalists?|authors?|recipients?|teams?|artists?|creators?)\b/.test(s))return row('conflict','The entrant appears responsible for additional creative work.');
    if(topic==='prize') {
      if(/\bcash\b/.test(s))return row('compatible','A cash award is stated.');
      if(/\bonly\b/.test(s))return row('conflict','The stated award is exclusively noncash.');
    }
    return row('review',topic==='unknown'?'Insufficient model evidence. Read this clause directly.':'Check the original wording and adjacent clauses.');
  }
  function review(input) {
    return input.split(/(?:\r?\n)+|(?<=[.!?])\s+(?=[A-Z])/).map(x=>x.trim()).filter(Boolean).map(judge);
  }
  return {labels,corpus,classify,judge,review};
})();
if(typeof module!=='undefined')module.exports=Clauseglass;
