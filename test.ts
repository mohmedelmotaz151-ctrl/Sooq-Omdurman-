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

import { advance, decide } from "./src/game";
for (const day of [1, 2, 3])
  for (const yes of [false, true]) {
    const g = fresh();
    buy(g, 0, 10);
    g.shelf = [0];
    g.day = day;
    openShop(g);
    g.visitors = 5;
    g.phase = "exit";
    advance(g);
    assert.equal(g.phase, "siren");
    assert.equal(g.visit, day);
    const cash = g.cash;
    g.phase = "official";
    decide(g, yes);
    if (day === 1 && !yes) {
      assert.equal(String(g.phase), "scale");
      decide(g, true);
      assert.equal(g.cash, cash - 200);
    } else if (!yes) {
      assert.equal(String(g.phase), "report");
      assert.equal(g.visitors, 5);
      next(g);
      openShop(g);
      assert.equal(String(g.phase), "open");
    } else {
      assert.equal(String(g.phase), "open");
      assert.equal(g.cash, cash - [0, 100, 150, 0][day]);
      assert.equal(g.stock[0], day === 3 ? 9 : 10);
      assert.equal(g.d.expense, [0, 100, 150, 50][day]);
    }
  }
const multi = fresh();
for (const i of [0, 1]) buy(multi, i, 10);
multi.shelf = [0, 1];
multi.visitors = 2;
openShop(multi);
const { id, extra, q, cash } = multi;
assert(extra >= 0);
pack(multi, extra);
assert.equal(multi.cash, cash);
pack(multi, id);
if (multi.deal) finish(multi, offer(multi));
assert.equal(multi.visitors, 3);
assert.equal(multi.d.happy, 1);
assert.equal(multi.stock[id], 10 - q);
assert.equal(multi.stock[extra], 9);
console.log("Multiple items, visits and reopening passed");
