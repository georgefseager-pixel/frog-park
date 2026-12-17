// Save: money, stock (how many of each species are in the pantry), upgrades bought, nights played,
// stars earned and which district you are working. Kept in the browser's local storage, so it
// survives closing the page.
const Save = (() => {
  const KEY = 'chefs-special-save-v1';
  const fresh = () => ({ money: 0, stock: {}, day: 0, served: 0, upgrades: {}, nights: 0, goodNights: 0, stars: 0, sweeps: 0, district: null });
  let data = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) data = Object.assign(data, JSON.parse(raw)); } catch (e) { /* no storage: play without saving */ }
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };
  return {
    get money() { return data.money; }, get day() { return data.day; }, get stock() { return data.stock; }, get served() { return data.served; },
    get nights() { return data.nights; }, get goodNights() { return data.goodNights; }, get stars() { return data.stars; }, get sweeps() { return data.sweeps; },
    get district() { return data.district; }, set district(id) { data.district = id; write(); },
    stockOf: id => data.stock[id] || 0,
    totalStock: () => Object.values(data.stock).reduce((a, b) => a + b, 0),
    addStock(id, n) { data.stock[id] = Math.max(0, (data.stock[id] || 0) + n); write(); },
    earn(coins) { data.money += coins; data.served++; write(); },
    bonus(coins) { data.money += coins; write(); },
    level: id => data.upgrades[id] || 0,
    buy(id, cost) { if (data.money < cost) return false; data.money -= cost; data.upgrades[id] = (data.upgrades[id] || 0) + 1; write(); return true; },
    noteNight(stars, home, sweep) { data.nights++; if (home) data.goodNights++; data.stars += stars; if (sweep) data.sweeps++; write(); },
    nextDay() { data.day++; write(); },
    wipe() { data = fresh(); write(); }
  };
})();
