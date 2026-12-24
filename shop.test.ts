import assert from "node:assert/strict";
import {
  fresh,
  buy,
  close,
  next,
  arrive,
  openShop,
  advance,
  decide,
  collect,
  total,
  finish,
  offer,
  pack,
  bargain,
  patience,
  rescue,
  type Game,
} from "./src/game";
import {
  improve,
  rank,
  cap,
  slots,
  expand,
  speed,
  expansion,
  minutes,
  cost,
  maxRank,
  titles,
  claimShop,
  assisted,
  delivery,
  batch,
  wholesale,
  dailyCost,
  rents,
  workTime,
  guests,
  specialty,
} from "./src/shop";
import { tick, migrate, minute } from "./src/projects";
const start = 1800000000000;
const old = migrate({
  version: 2,
  production: fresh().production,
  up: [0, 1, 2, 6],
  cash: 4567,
});
assert.equal(old.shop, 1);
assert.equal(slots(old), 4);
assert.equal(cap(old), 40);
assert.equal(rank(old, 6), 1);
assert.equal(old.cash, 4567);
const g = fresh();
g.production.clock = start;
assert(!improve(g, 6));
assert(expand(g, start));
assert(!expand(g, start));
assert.equal(g.cash, 0);
rescue(g);
g.shelf = [0];
openShop(g);
assert.equal(g.phase, "open");
const restored = migrate(JSON.parse(JSON.stringify(g)));
const job = restored.expanding!;
assert(!speed(restored, job, false, start));
assert(speed(restored, job, true, start + 2 * minute));
assert.equal(job.end, start + 6 * minute);
assert(!speed(restored, job, true, start + 3 * minute));
tick(restored, job.end - 1);
assert.equal(restored.shop, 1);
tick(restored, job.end);
assert.equal(restored.shop, 2);
assert.equal(restored.phase, "open");
assert.equal(restored.expanding, null);
assert(claimShop(restored, 0));
assert(!claimShop(restored, 0));
const rich = fresh();
rich.cash = 2000000;
rich.day = 2;
rich.production.clock = start;
for (let l = 1; l <= 4; l++) {
  const before = rich.cash,
    t = rich.production.clock;
  assert(expand(rich, t));
  assert.equal(before - rich.cash, expansion[l]);
  assert.equal(rich.expanding!.end - t, minutes[l] * minute);
  tick(rich, t + minutes[l] * minute);
  assert.equal(rich.shop, l + 1);
  assert.equal(specialty(rich).length, l);
}
assert(!expand(rich));
const w = wholesale(rich, 0),
  time = workTime(rich);
for (const i of titles.keys()) {
  while (rank(rich, i) < maxRank(i)) {
    const p = cost(rich, i),
      cash = rich.cash;
    assert(improve(rich, i));
    assert.equal(rich.cash, cash - p);
    assert(Math.abs(cost(rich, i) / p - 1.6) < 0.01);
  }
  assert(!improve(rich, i));
}
assert.equal(cap(rich), 220);
assert.equal(slots(rich), 30);
assert.equal(batch(rich), 60);
assert(wholesale(rich, 0) < w);
assert(workTime(rich) > time);
assert.equal(guests(rich), 31);
assert.equal(patience(rich), 37);
rich.stock[16] = 100;
rich.stock[17] = 100;
rich.stock[0] = 30;
rich.left = 5;
assert(assisted(rich));
rich.helped = 10;
assert(!assisted(rich));
rich.deliveryOrder = true;
assert.equal(delivery(rich), 16);
assert.equal(offer(rich), 77);
close(rich);
assert.equal(rich.stock[16], 100);
assert.equal(rich.stock[17], 100);
assert.equal(rich.d.expense, dailyCost(rich));
assert.equal(rich.d.rent, rents[5]);
assert(claimShop(rich, 1));
assert(claimShop(rich, 2));
let seed = 1;
Math.random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
function trade(x: Game) {
  const ids = [2, 1, 4, 6, 7, 3, 5, 0, 8, 9].slice(0, Math.min(10, slots(x)));
  for (const i of ids) {
    const quantity = Math.min(
      cap(x) - x.stock[i],
      Math.floor(x.cash / wholesale(x, i)),
      18 - x.stock[i],
    );
    if (quantity > 0) assert(buy(x, i, quantity));
  }
  rescue(x);
  x.shelf = ids.filter((i) => x.stock[i]);
  if (!x.shelf.length)
    x.shelf = x.stock.flatMap((n, i) => (n ? [i] : [])).slice(0, slots(x));
  assert(x.shelf.length);
  openShop(x);
  while (x.phase !== "report") {
    if (x.phase === "repay") collect(x);
    else if (x.phase === "exit") advance(x);
    else if (x.phase === "siren") {
      x.phase = "official";
      decide(x, x.cash >= x.fee);
    } else if (x.phase === "scale") decide(x, true);
    else {
      assert.equal(x.phase, "open");
      x.time -= 2;
      x.left -= 2;
      if (!x.stock[x.id] || Math.random() < 0.04) finish(x, 0);
      else {
        pack(x);
        if (x.extra >= 0) pack(x, x.extra);
        if (x.deal) bargain(x, 0);
        if (x.phase === "open") finish(x, total(x));
      }
    }
  }
  assert(x.cash >= 0 && Number.isSafeInteger(x.cash));
  assert(x.stock.every((n) => n >= 0 && n <= cap(x)));
  next(x);
}
const averages = [];
for (let l = 1; l <= 5; l++) {
  const x = fresh();
  x.day = 5;
  x.cash = 50000;
  x.shop = l;
  for (let d = 0; d < 400; d++) trade(x);
  averages.push(Math.round((x.cash - 50000) / 400));
}
console.log("Daily net cash by shop", averages);
assert(averages.every((v, i) => v > 0 && (!i || v > averages[i - 1])));
const results = [];
for (let run = 0; run < 12; run++) {
  const x = fresh();
  x.production.clock = start;
  let time = start;
  while (x.day <= 1000) {
    if (!x.expanding && x.shop < 5 && x.cash > expansion[x.shop] + 6000)
      expand(x, time);
    if (x.shop >= 2)
      for (const i of [3, 10, 8, 7, 14, 1, 0, 4, 5, 9, 2, 6, 11, 12, 13, 15]) {
        if (x.cash > cost(x, i) + 6500 && (x.shop === 5 || rank(x, i) < 2))
          improve(x, i);
      }
    if (x.shop === 5 && titles.every((_, i) => rank(x, i) === maxRank(i)))
      break;
    trade(x);
    time += 4 * minute;
    tick(x, time);
  }
  results.push(x.day);
}
console.log("Days to all upgrades", results);
assert(results.every((n) => n > 40 && n <= 1000));
