/** What you wear. Every one is earned by living a certain way, and none of them does anything. */
export type LookId = 'mint' | 'orange' | 'white' | 'gold' | 'black' | 'red' | 'violet' | 'blue';
export interface Look { name: string; how: string; cape: [number, number]; shade: [number, number]; suit: [number, number]; body: [number, number] }
const NAVY = { suit: [0x18244a, 0x2b3c70] as [number, number], body: [0x1c2a56, 0x324781] as [number, number] };
/** Pairs are in the dark, in the light. */
export const LOOKS: Record<LookId, Look> = {
  mint: { name: 'The original', how: '', cape: [0x0f6a5d, 0x2ff3d0], shade: [0x0a4a42, 0x18b79d], ...NAVY },
  orange: { name: 'Overalls', how: 'Survive a week', cape: [0x7a3a10, 0xff8a2a], shade: [0x55270a, 0xc9620f], suit: [0x2a2f38, 0x4b5462], body: [0x323844, 0x5a6576] },
  white: { name: 'Clean Hands', how: 'Survive a week without killing', cape: [0x76809c, 0xf4f7ff], shade: [0x59627c, 0xc3cbe0], suit: [0x46506e, 0x9aa7c8], body: [0x525d7e, 0xb4c0dc] },
  gold: { name: 'The Mural', how: 'End a week Loved', cape: [0x7a5a10, 0xffd34d], shade: [0x57400a, 0xd1a01f], suit: [0x4a1a2c, 0x8a2f50], body: [0x561f34, 0xa23a5e] },
  black: { name: 'Bad Dream', how: 'End a week Feared', cape: [0x1a1c26, 0x3a3f52], shade: [0x12141b, 0x282c3a], suit: [0x101118, 0x1f222e], body: [0x14161f, 0x282c3a] },
  red: { name: 'Eviction', how: 'Take down the Landlord', cape: [0x7a1420, 0xff3b4e], shade: [0x560c16, 0xb81f30], suit: [0x23202c, 0x3f3a4e], body: [0x2a2635, 0x4b455d] },
  violet: { name: 'Nobody', how: 'Earn the name Ghost', cape: [0x43267a, 0xa678ff], shade: [0x2f1a57, 0x7a4fd0], suit: [0x1c1a34, 0x35325e], body: [0x211f3d, 0x403c6e] },
  blue: { name: 'Not a Scratch', how: 'Earn the name Untouchable', cape: [0x174a80, 0x4aa8ff], shade: [0x0f3560, 0x2a7ac9], suit: [0x5a1a22, 0x9c3140], body: [0x681f29, 0xb23a4a] },
};
export const ALL_LOOKS = Object.keys(LOOKS) as LookId[];
/** The one being worn. The scene reads this every frame. */
export const worn = { id: 'mint' as LookId };
