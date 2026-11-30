/** The Mysteries Ledger. Numbers match docs/02-story.md. */
export const MYSTERIES: Record<number, { title: string; thought: string }> = {
  1: { title: 'Who Stilled the Colonel?', thought: "Pip didn't do it. I just KNOW it." },
  2: { title: 'What was on the roof?', thought: 'Mr. Plumage said it had springs for legs…' },
  3: { title: 'Why was there grey fur on the roof hatch?', thought: "Inspector Basset says rat. I say no." },
  4: { title: 'Why is Tiggle fluffier than his brother?', thought: 'Brother says "exuberantly stitched." Hmm.' },
  5: { title: 'Who stole the Heart of Londown?', thought: '' },
  6: { title: 'Who Stilled the Professor?', thought: '' },
  7: { title: 'What did the Professor discover about Exhibit 47?', thought: '' },
  8: { title: "Why was the Mender's report wrong?", thought: '' },
  9: { title: 'Why does Tiggle have the Thimbleton mark?', thought: '' },
  10: { title: 'Who Stilled Mr. Cogwell?', thought: '' },
  11: { title: 'Who is "W."?', thought: '' },
  12: { title: 'What happened at the Workshop ten years ago?', thought: '' },
  13: { title: 'What is No. 1000?', thought: '' },
  14: { title: 'Who Stilled Mrs. Crumpet?', thought: '' },
  15: { title: 'Whose pin was in her paw?', thought: '' },
  16: { title: "Who wore Brother's spare suit?", thought: '' },
  17: { title: 'Where do the stolen hearts go?', thought: '' },
  18: { title: 'Who is Exhibit 47?', thought: '' },
  19: { title: 'Who is Spring-Heeled Jack?', thought: '' },
};

/** "Tiggle's Thoughts": what to do next, chosen by the first matching condition. */
export const OBJECTIVES: { when: string; text: string }[] = [
  { when: 'c1_started and not c1_tearoom_done', text: "Let's look round the tea room, Brother! And talk to everyone." },
  { when: 'c1_tearoom_done and not c1_heard_montague', text: "That peacock on the Lane says he saw everything. Let's ask him!" },
  { when: 'c1_heard_montague and not c1_lockbox_seen', text: 'We should go to Scotland Yarn and see Pip in the Lockbox.' },
  { when: 'c1_lockbox_seen and not c2_gala_open', text: "Have we got everything? Pip's cap, Basset's sketch, the newspaper…" },
  { when: 'c2_gala_open and not c2_met_all', text: "Let's say hello to everybody at the party, Brother! And find Exhibit 47." },
  { when: 'c2_met_all and not c2_night_open', text: "I think it's nearly time for the unveiling!" },
  { when: 'c2_night_open and not c2_lockbox_seen', text: "Let's search the gallery, the hall, the office and the roof. Then visit Marvello." },
  { when: 'c2_lockbox_seen and not c2_day2', text: "Have we looked under the plinth? And at the gas room door? And on the roof?" },
  { when: 'c2_day2', text: "Somebody in this museum has been handling red glass. Let's check the cloakroom." },
  { when: 'c3_open and not c3_lockbox_seen', text: "Let's look round the factory and Mr. Cogwell's office, then visit Nell in the Lockbox." },
  { when: 'c3_lockbox_seen and solved(033) and not has(letter_w)', text: "Nell said Miss Pinch keeps a tiny drawer key on her chain. Let's look at her desk drawer in Mr. Cogwell's office!" },
  { when: 'c3_lockbox_seen', text: "We need Tock's cylinder sorted out, and to open the safe. Then home." },
];
