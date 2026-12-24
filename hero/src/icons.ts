import type { PowerId } from './sim/powers';
const i = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
export const ICONS: Record<PowerId, string> = {
  laser: i('M1 8C3 4 11 4 13 8 11 12 3 12 1 8zM7 6a2 2 0 100 4 2 2 0 000-4zM13.500 10.500l1.500-1.500 8 8-1.500 1.500zM8.500 13.500l2-1 5 8.500-2 1z'), speed: i('M9 4h13l-3 5h4L12 22l2-9H9zM2 7h5v2H2zM1 12h6v2H1zM3 17h5v2H3z'),
  ice: i('M11 1h2v5l3-2 1 2-4 3v2l2-1 4-4 2 1-3 3h4v2h-4l3 3-2 1-4-4-2-1v2l4 3-1 2-3-2v5h-2v-5l-3 2-1-2 4-3v-2l-2 1-4 4-2-1 3-3H2v-2h4L3 7l2-1 4 4 2 1V9L7 6l1-2 3 2z'), hide: i('M4 2l18 18-2 2-3.500-3.500C9 21 3 17 1 12c1-2 2.500-4 4.500-5.200L2 4zM8 9.500a4.500 4.500 0 006 6zM9.500 5.300C16 4 21 7.500 23 12c-.7 1.600-1.700 3-3 4.200L16.400 12.500A4.500 4.500 0 0011.500 7.600z'),
  blast: i('M2 10h7v4H2zM11 6l3-1c3 4 3 10 0 14l-3-1c2-4 2-8 0-12zM16 4l3-1c4 5 4 13 0 18l-3-1c3-5 3-11 0-16z'), field: i('M12 1a11 11 0 100 22 11 11 0 000-22zM12 3.500a8.500 8.500 0 110 17 8.500 8.500 0 010-17zM12 7a2 2 0 110 4 2 2 0 010-4zM9 12h6v3h-1v4h-4v-4H9z'),
  fly: i('M12 2l8 9h-5v4H9v-4H4zM9 17h6v2H9zM10 21h4v2h-4z'),
  shadow: i('M15.500 2a10 10 0 1 0 0 20A12.500 12.500 0 0 1 15.500 2z'), voice: i('M3 4h18v12h-9l-5 5v-5H3zM7 8v2h10V8zM7 11.500v2h7v-2z'),
  tele: i('M3 3h6v9a3 3 0 006 0V3h6v9a9 9 0 01-18 0zM5 5v2h2V5zM17 5v2h2V5z'), volt: i('M14 1L4 14h6l-2 9 12-14h-7z'),
  force: i('M3 9h3V5h3v4h1V3h3v6h1V4h3v5h1V6h3v10l-4 6H9l-6-6z'), skin: i('M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z'),
};
