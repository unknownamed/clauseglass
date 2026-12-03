const assert = require('node:assert/strict');
const model = require('./engine.js');
const examples = [
  ['appearance','compatible','Finalists are invited to attend the awards gala.'],
  ['appearance','conflict','Finalists must travel to the venue for the ceremony.'],
  ['appearance','review','The award ceremony takes place at city hall.'],
  ['appearance','compatible','All finalists may present their work online.'],
  ['fee','conflict','Entry costs ten euros per project.'],
  ['fee','compatible','There is no submission fee.'],
  ['authorship','conflict','AI-generated images are prohibited.'],
  ['authorship','compatible','Applicants must disclose AI assistance.'],
  ['followup','conflict','Winning artists must create another promotional film.'],
  ['publication','review','The organizer may reproduce the winning work.'],
  ['prize','compatible','The top three receive a cash award.'],
  ['prize','conflict','The only prize is a gift card.'],
  ['fee','review','There is no entry fee unless a second work is entered.'],
  ['unknown','review','Please retain a copy for your records.']
];
let correctTopic = 0, correctOutcome = 0;
for (const [topic,outcome,text] of examples) {
  assert(!Object.values(model.corpus).flat().includes(text));
  const r=model.judge(text);
  correctTopic+=r.topic===topic;correctOutcome+=r.kind===outcome;
  console.log([r.topic,r.kind,text].join('\t'));
}
assert.equal(model.review('  ').length,0);
assert.equal(model.review('First clause.\nSecond clause.').length,2);
assert.equal(model.judge('There is no entry fee but finalists must travel to the venue.').kind,'review');
assert.equal(model.judge('AI assistance is not prohibited.').kind,'review');
console.log(`Synthetic diagnostics: ${correctTopic}/${examples.length} topic; ${correctOutcome}/${examples.length} disposition. These authored examples are not an independent benchmark.`);
