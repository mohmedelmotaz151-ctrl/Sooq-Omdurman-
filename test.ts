import assert from "node:assert/strict";
import {
  fresh,
  buy,
  openShop,
  close,
  next,
  finish,
  arrive,
  pack,
  offer,
  total,
  profit,
  cap,
  rescue,
  count,
  costs,
  middle,
} from "./src/game";
let seed = 73;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let gains = 0;
for (let run = 0; run < 100; run++) {
  const g = fresh();
  for (let day = 1; day <= 60; day++) {
    const start = g.cash;
    assert(!buy(g, 0, cap(g) + 1));
    rescue(g);
    const j = 1 + (run % (count(g) - 1));
    g.shelf = [0, j];
    for (const i of g.shelf)
      buy(
        g,
        i,
        Math.min(
          Math.floor(g.cash / g.prices[i]),
          Math.max(0, 16 - g.stock[i]),
        ),
      );
    if (g.cash < 350 && !g.stock[0]) rescue(g);
    assert(g.stock.some(Boolean));
    if (!g.shelf.some((i) => g.stock[i]))
      g.shelf = [g.stock.findIndex(Boolean)];
    const before = g.cash;
    openShop(g);
    assert.equal(g.phase, "open");
    while (g.visitors < g.limit) {
      if (!g.stock[g.id] || run % 10 === 0 || Math.random() < 0.05)
        finish(g, 0);
      else {
        pack(g);
        if (g.phase !== "exit")
          finish(g, g.deal ? (run % 2 ? offer(g) : middle(g)) : total(g));
      }
      if (g.visitors < g.limit) {
        g.phase = "open";
        arrive(g);
      }
    }
    close(g);
    assert(
      g.cash >= 0 &&
        g.stock.every(
          (n, i) =>
            n >= 0 && n <= cap(g) && g.value[i] >= 0 && (n || !g.value[i]),
        ),
    );
    assert(g.rep >= 0 && g.rep <= 100);
    assert(g.cash <= before + g.d.sales);
    if (profit(g) > 0) gains++;
    if (day === 1 && run % 10)
      assert(g.cash + g.value.reduce((a, b) => a + b, 0) === start + profit(g));
    if (g.cash > 7000 && g.up.length < 8) {
      g.cash -= costs[g.up.length];
      g.up.push(g.up.length);
    }
    next(g);
  }
}
assert(gains > 4300);
console.log("6000 days, profitable:", gains);
