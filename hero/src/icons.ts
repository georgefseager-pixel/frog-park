import type { PowerId } from './sim/powers';
const i = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
export const ICONS: Record<PowerId, string> = {
  fly: i('M12 2l8 9h-5v4H9v-4H4zM9 17h6v2H9zM10 21h4v2h-4z'), see: i('M1 12C5 5 19 5 23 12 19 19 5 19 1 12zM12 7.5a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM12 10a2 2 0 110 4 2 2 0 010-4z'),
  shadow: i('M15.500 2a10 10 0 1 0 0 20A12.500 12.500 0 0 1 15.500 2z'), voice: i('M3 4h18v12h-9l-5 5v-5H3zM7 8v2h10V8zM7 11.500v2h7v-2z'),
  tele: i('M3 3h6v9a3 3 0 006 0V3h6v9a9 9 0 01-18 0zM5 5v2h2V5zM17 5v2h2V5z'), volt: i('M14 1L4 14h6l-2 9 12-14h-7z'),
  force: i('M3 9h3V5h3v4h1V3h3v6h1V4h3v5h1V6h3v10l-4 6H9l-6-6z'), skin: i('M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z'),
};
