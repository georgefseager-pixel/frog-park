// Save: money, stock (how many of each species are in the pantry) and how many days have gone by.
// Kept in the browser's local storage, so it survives closing the page.
const Save = (() => {
  const KEY = 'chefs-special-save-v1';
  let data = { money: 0, stock: {}, day: 0, served: 0 };
  try { const raw = localStorage.getItem(KEY); if (raw) data = Object.assign(data, JSON.parse(raw)); } catch (e) { /* no storage: play without saving */ }
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };
  return {
    get money() { return data.money; }, get day() { return data.day; }, get stock() { return data.stock; }, get served() { return data.served; },
    stockOf: id => data.stock[id] || 0,
    totalStock: () => Object.values(data.stock).reduce((a, b) => a + b, 0),
    addStock(id, n) { data.stock[id] = Math.max(0, (data.stock[id] || 0) + n); write(); },
    earn(coins) { data.money += coins; data.served++; write(); },
    nextDay() { data.day++; write(); },
    wipe() { data = { money: 0, stock: {}, day: 0, served: 0 }; write(); }
  };
})();
