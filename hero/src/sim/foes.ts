import type { Kind } from './level';
import type { PowerId } from './powers';
/** The villains. One of them runs each week. Every one is a different puzzle, and some have a power you can learn by beating them. */
export type FoeId = 'lord' | 'twins' | 'surgeon' | 'major' | 'overtime' | 'switch' | 'everyman' | 'hush';
type Story = [string, string];
export interface Foe {
  /** In a sentence, and in a headline. */ what: string; name: string;
  /** What sort of building they live in, and what it says on the door. */ home: 'lord' | 'club' | 'hospital' | 'house' | 'museum' | 'depot' | 'tower' | 'bank'; place: string; them: string; kind: Kind;
  /** The trick to them. */ tip: string; power?: PowerId;
  news: Story[]; dead: Story; caught: Story; left: Story; obit: Story;
}
export const FOES: Record<FoeId, Foe> = {
  lord: { what: 'the Landlord', name: 'Landlord', home: 'lord', place: 'Eden Tower', them: 'enforcers', kind: 'shot', tip: 'Three fuse boxes power his shield.',
    news: [['Mystery buyer takes Eden Street', 'All of it'], ['Rents double overnight', 'Tenants blame “the Landlord”'], ['Every gang in the city pays the same rent', 'It’s due on Saturday'], ['Landlord buys police station', 'Officers now sublet'], ['Landlord fits cameras in every room', 'He says they’re for you'], ['Landlord: “Come up. I dare you.”', 'Eden Tower, top floor']],
    dead: ['Landlord killed in his own penthouse', 'Tenants told rent is “probably cancelled”'], caught: ['Landlord led out in handcuffs', 'He asked for a receipt'], left: ['Hero visits Landlord, leaves', 'Rents to go up on Monday'], obit: ['Landlord evicts hero', 'Deposit will not be returned'] },
  twins: { what: 'the Proctor Twins', name: 'Proctor Twins', home: 'club', place: 'Proctors\u2019', them: 'doormen', kind: 'gun', tip: 'Drop one and the other picks him up.', power: 'link',
    news: [['Two men seen in two places at once', 'Police baffled, then not'], ['Proctor Twins buy nightclub', 'One each'], ['Proctors: “We share everything”', 'Including alibis'], ['Witness picks out Proctor', 'Asked which one, he left town'], ['Proctors get up after shooting', 'Each says the other helped'], ['Proctors’ open late tonight', 'Guest list has one name on it']],
    dead: ['Proctor Twins die together', 'They’d have wanted that'], caught: ['Proctor Twins share a cell', 'One wants the top bunk. So does the other'], left: ['Proctors’ stays open', 'Hero left before last orders'], obit: ['Hero beaten two to one', 'He only counted one of them'] },
  surgeon: { what: 'Doctor Again', name: 'Doctor Again', home: 'hospital', place: 'St Agatha\u2019s', them: 'patients', kind: 'gun', tip: 'Her men get back up. Unless they\u2019re tied, or dead.', power: 'regrow',
    news: [['Robbers knocked out, back at work by lunch', 'Doctors amazed. One in particular'], ['St Agatha’s sold to private doctor', 'Waiting times “nil”'], ['Doctor Again: “Nobody stays down”', 'Struck off twice, came back twice'], ['Gangs offered free health care', 'Best plan in the city'], ['Same man arrested four times in one night', 'Said he felt better each time'], ['Doctor Again will see you now', 'St Agatha’s, tonight']],
    dead: ['Doctor Again won’t be', 'Nobody there knew how to do it'], caught: ['Doctor Again arrested', 'Patients asked to stay where they are'], left: ['Hero discharges himself', 'Doctor advised against it'], obit: ['Doctor Again loses one', 'She says she didn’t try'] },
  major: { what: 'the Major', name: 'Major', home: 'house', place: 'Tallow Lodge', them: 'beaters', kind: 'shot', tip: 'He hunts you, and he always knows where you are.', power: 'snare',
    news: [['Big game hunter retires to city', 'Says he’s run out of animals'], ['The Major books zoo, zoo now empty', '“Not a challenge”'], ['Major places order for one large frame', 'Cape-sized'], ['The Major: “It’s the running I like”', 'Seen measuring rooftops'], ['Footprints cast in plaster on six roofs', 'All size nine. All yours'], ['Major turns out his lights', 'Tallow Lodge, tonight. Come on foot']],
    dead: ['The Major bagged at last', 'Wall space available'], caught: ['Major caught in own trap', 'He was very sporting about it'], left: ['Hero gets away from the Major', 'He says that’s the best bit'], obit: ['Major gets his trophy', 'It’s going over the fireplace'] },
  overtime: { what: 'Overtime', name: 'Overtime', home: 'museum', place: 'The Clock Museum', them: 'timekeepers', kind: 'gun', tip: 'Knock him out and he goes back four seconds. Then do it again.', power: 'rewind',
    news: [['Man wins lottery five times', 'Kept “having another go”'], ['Every clock in museum four seconds slow', 'Curator says they were fine a moment ago'], ['Overtime never loses an argument', 'He just has it again'], ['Bank robbed, then hadn’t been, then had', 'Police interview everyone twice'], ['Overtime: “We’ve already met”', 'You haven’t. Yet'], ['Overtime expects you at midnight', 'He’s seen how it goes']],
    dead: ['Overtime runs out', 'He was four seconds from fine'], caught: ['Overtime doing time', 'He keeps asking to start again'], left: ['Hero leaves Overtime to it', 'Again'], obit: ['Overtime beats hero, third attempt', 'Hero only got one'] },
  switch: { what: 'Switch', name: 'Switch', home: 'depot', place: 'Switch & Son Removals', them: 'removal men', kind: 'gun', tip: 'Hit her and one of her men takes it. Run her out of men.', power: 'swap',
    news: [['Prisoner found in warder’s uniform', 'Warder found in cell'], ['Switch leaves court by swapping with judge', 'Judge got six years'], ['Bodyguard wanted, no questions asked', 'Eleventh advert this month'], ['Switch: “Get someone else to do it”', 'They always do'], ['Man shot in place of employer', 'He was across the road at the time'], ['Switch moving out tonight', 'Everything must go']],
    dead: ['Switch dead, nobody left to swap with', 'Her men had all been used'], caught: ['Police have Switch, they think', 'They’re keeping an eye on the sergeant'], left: ['Hero leaves without Switch', 'Or possibly with'], obit: ['Hero in wrong place', 'Switch had just been standing there'] },
  everyman: { what: 'Mister Everyman', name: 'Everyman', home: 'tower', place: 'Everyman Holdings', them: 'associates', kind: 'gun', tip: 'Only one is real. Fakes glow in the dark.', power: 'decoy',
    news: [['Same man elected to nine boards', 'He attended all of them at once'], ['Mister Everyman queues alone', 'He was the whole queue'], ['Every witness describes the same man', 'All of them were also him'], ['Everyman firm reports perfect attendance', 'Staff described as “familiar”'], ['Power cut reveals glowing office workers', 'Everyman calls it “a rash”'], ['Mister Everyman will all see you now', 'Everyman Holdings, tonight']],
    dead: ['Everyman dead. The real one', 'Coroner checked under a light, then without'], caught: ['Real Everyman arrested', 'The others went out like bulbs'], left: ['Hero gives up looking for Everyman', 'He was right there. And there'], obit: ['Hero outnumbered by one man', 'He was four of the witnesses, too'] },
  hush: { what: 'Hush', name: 'Hush', home: 'bank', place: 'Hush Private Bank', them: 'tellers', kind: 'gun', tip: 'Only she can hear you. But if one sees you, they all do.', power: 'hush',
    news: [['Bank robbed, nobody heard a thing', 'Including the drill'], ['Church bells stop working', 'They’re swinging. That’s all'], ['Hush takes over private bank', 'Staff no longer speak. Or need to'], ['Entire gang turns round at once', 'Pigeon “very embarrassed”'], ['Hush says nothing', 'Everybody understood'], ['                    ', 'Hush Private Bank, tonight']],
    dead: ['Hush, for good', 'A minute’s noise will be observed'], caught: ['Hush has right to remain silent', 'She’s using it'], left: ['Hero leaves quietly', 'Hush didn’t mention it'], obit: ['Nobody heard hero die', 'They all saw it, though'] },
};
FOES.hush.news[5] = ['“...”', 'Hush Private Bank, tonight'];
export const ALL_FOES = Object.keys(FOES) as FoeId[];
export const isFoe = (s: string): s is FoeId => s in FOES;
/** Whose power this is, if you have to beat someone for it. */
export const teacher = (p: string): FoeId | undefined => ALL_FOES.find((f) => FOES[f].power === p);
/** Who's in charge this week: somebody you haven't beaten, for as long as there is one, and never the same one twice running. */
export function boss(beat: string[], before: string, rnd: () => number): FoeId { const other = ALL_FOES.filter((f) => f !== before), l = other.filter((f) => !beat.includes(f)), a = l.length ? l : other; return a[Math.floor(rnd() * a.length)]; }
