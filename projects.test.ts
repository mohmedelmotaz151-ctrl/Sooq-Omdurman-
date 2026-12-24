import { suggested } from "./src/game";
import { buildTime, accelerate, primaryCost } from "./src/projects";
import assert from "node:assert/strict";
import {
  base,
  buy,
  cap,
  close,
  collect,
  finish,
  fresh,
  lvl,
  next,
  openShop,
  removeStock,
  rescue,
  total,
  arrive,
} from "./src/game";
import {
  tick,
  reason,
  minute,
  migrate,
  plans,
  invest,
  price,
  redeem,
  duration,
} from "./src/projects";
const start = 1_800_000_000_000;
function game() {
  const g = fresh();
  g.xp = 40;
  g.cash = 5000000;
  g.production.clock = start;
  return g;
}
const legacy = {
  ...fresh(),
  cash: 987,
  day: 27,
  version: 1,
  production: undefined,
  stock: [5, ...Array(17).fill(0)],
  debts: [{ person: 4, due: 27, amount: 120 }],
};
const migrated = migrate(legacy, start);
assert.equal(migrated.stock.length, 33);
assert.equal(migrated.stock[0], 5);
assert.equal(migrated.cash, 987);
assert.deepEqual(migrated.debts, legacy.debts);
assert.equal(migrated.production.clock, start);
assert.equal(migrated.version, 3);
assert.equal(plans.length, 34);
const g = game();
const initial = price(g, 0);
assert(invest(g, 0, false, start));
assert.equal(price(g, 0), Math.round(initial * 1.15));
assert(invest(g, 0, false, start));
for (let m = 1; m <= 10; m++) {
  tick(g, start + m * minute);
  assert.equal(g.stock[0], 2 * Math.floor(m / 5));
}
assert(redeem(g, 0));
assert(!redeem(g, 0));
assert(invest(g, 0, true, g.production.clock));
tick(g, start + 14 * minute);
assert.equal(g.stock[0], 6);
assert(buy(g, 0, 13));
tick(g, start + 18 * minute);
assert.equal(g.stock[0], 20);
assert.equal(reason(g, 0), "المخزن ممتلئ");
tick(g, start + 150 * minute);
removeStock(g, 0, 2);
tick(g, start + 150 * minute);
assert.equal(g.stock[0], 19);
tick(g, start + 150 * minute);
assert.equal(g.stock[0], 19);
assert(g.production.sites[0].units.every((x) => x === 0));
const stalled = game();
invest(stalled, 16, false, start);
tick(stalled, start + 30 * minute);
buy(stalled, 6, 1);
assert.match(reason(stalled, 16), /ينقص سمسم/);
tick(stalled, start + 100 * minute);
assert.equal(stalled.stock[6], 1);
assert.equal(stalled.stock[18], 0);
buy(stalled, 6, 1);
stalled.shelf = [6];
openShop(stalled);
tick(stalled, start + 110 * minute);
assert.equal(stalled.stock[6], 2);
stalled.phase = "prep";
tick(stalled, start + 115 * minute);
assert.equal(stalled.stock[18], 1);
assert.equal(stalled.value[18], 130);
stalled.shelf = [18];
openShop(stalled);
assert.equal(stalled.id, 18);
finish(stalled, total(stalled));
assert.equal(stalled.d.cost, 130);
assert(stalled.d.sales > 130);
for (const [k, p] of plans.entries()) {
  const x = game();
  const wait = buildTime(x, k);
  assert(invest(x, k, false, start));
  let input = 0;
  for (const [id, n] of p.inputs) {
    x.stock[id] = n;
    x.value[id] = n * base[id];
    input += n * base[id];
  }
  assert(x.sell[p.out] * p.qty > input);
  tick(x, start + wait + p.minutes * minute);
  assert.equal(x.stock[p.out], p.qty);
  assert.equal(x.value[p.out], input);
  for (const [id] of p.inputs) assert.equal(x.stock[id], 0);
  if (p.alternative !== undefined) {
    x.stock[p.alternative] = 3;
    x.stock[0] = 2;
    tick(x, start + wait + 2 * p.minutes * minute);
    assert.equal(x.stock[p.out], p.qty * 2);
  }
}
const chain = game();
for (const k of [0, 1, 1, 16, 17]) invest(chain, k, false, start);
tick(chain, start + 307 * minute);
assert.equal(chain.stock[19], 1);
assert(chain.production.made[18] >= 2);
const saved = JSON.stringify(chain);
const offline = migrate(JSON.parse(saved)),
  eight = migrate(JSON.parse(saved));
tick(offline, start + 2000 * minute);
tick(eight, start + 787 * minute);
assert.deepEqual(offline.stock, eight.stock);
assert.deepEqual(offline.production.made, eight.production.made);
assert(!tick(offline, start + 2000 * minute).added.some(Boolean));
assert(!tick(offline, start).added.some(Boolean));
assert(redeem(offline, 1));
assert(!redeem(offline, 1));
assert(!invest(fresh(), 17));
let advanced = 0,
  sold = 0;
for (let run = 0; run < 40; run++) {
  const x = fresh();
  x.production.clock = start;
  let time = start;
  for (let day = 0; day < 250; day++) {
    const idx = [0, 1, 16, 1, 17, 2, 18, 3, 21][day % 9];
    if (!x.production.sites[idx].units.length && x.cash > price(x, idx) + 1000)
      invest(x, idx, false, time);
    time += minute * (1 + ((day + run) % 18));
    tick(x, time);
    if (x.cash < 350) rescue(x);
    for (const i of [0, 6])
      if (x.stock[i] < 8)
        buy(x, i, Math.min(8, Math.floor(x.cash / x.prices[i])));
    rescue(x);
    x.shelf = [19, 18, 20, 21, 0, 6, 3, 5]
      .filter((i) => x.stock[i] > 0)
      .slice(0, 2);
    assert(x.shelf.length);
    openShop(x);
    while (x.phase === "repay") collect(x);
    while (x.visitors < x.limit) {
      const success = run % 7 !== 0 && x.stock[x.id] >= x.q;
      if (success && x.id >= 18) sold++;
      finish(x, success ? total(x) : 0);
      if (x.visitors < x.limit) {
        x.phase = "open";
        arrive(x);
      }
    }
    close(x);
    assert(x.cash >= 0 && Number.isSafeInteger(x.cash));
    assert(
      x.stock.every(
        (n, i) =>
          n >= 0 && n <= cap(x) && x.value[i] >= 0 && (n > 0 || !x.value[i]),
      ),
    );
    for (const [k, s] of x.production.sites.entries()) {
      assert(s.units.every((v) => v >= 0 && v <= duration(plans[k], s)));
      if (s.units.length) assert(price(x, k) > plans[k].cost);
    }
    next(x);
  }
  if (lvl(x) === 5) advanced++;
}
assert(sold > 0 && advanced > 30);
console.log({ days: 10000, advanced, sold });

const capped = game();
invest(capped, 5, false, start);
tick(capped, start + 970 * minute);
assert.equal(capped.production.clock, start + 970 * minute);
assert.equal(
  capped.production.sites[5].last,
  start + (970 - 480 + 7 * 20) * minute,
);
const timing = game();
invest(timing, 0, false, start);
tick(timing, start + 4 * minute);
invest(timing, 0, false, start + 4 * minute);
tick(timing, start + 5 * minute);
assert.equal(timing.stock[0], 1);
timing.production.sites[0].paused = true;
tick(timing, start + 50 * minute);
assert.equal(timing.stock[0], 1);
timing.production.sites[0].paused = false;
tick(timing, start + 54 * minute);
assert.equal(timing.stock[0], 2);
const scarce = game();
let t = start;
for (const i of [16, 16, 16]) {
  assert(invest(scarce, i, false, t));
  t = scarce.production.sites[i].job!.end;
  tick(scarce, t);
}
assert(redeem(scarce, 2));
assert(!redeem(scarce, 2));
buy(scarce, 6, 5);
tick(scarce, t + 10 * minute);
assert.equal(scarce.stock[6], 1);
assert.equal(scarce.stock[18], 2);
assert.equal(scarce.value[18], 260);
assert(!tick(scarce, t + 10 * minute).added.some(Boolean));

const model = game();
assert.equal(primaryCost(30), 10000);
assert.equal(primaryCost(85), 15500);
assert.equal(primaryCost(62), 12000);
const payback: number[][] = [[], []];
for (const [k, p] of plans.entries()) {
  const factory = !!p.inputs.length;
  for (const q of plans) {
    if (
      (factory && !q.inputs.length) ||
      (factory === !!q.inputs.length && suggested(p.out) > suggested(q.out))
    )
      assert(p.cost > q.cost, p.name);
  }
  assert(
    factory
      ? p.cost >= 100000 && p.cost <= 300000
      : p.cost === primaryCost(suggested(p.out)),
  );
  assert.equal(price(model, k, true), p.cost / 2);
  for (let i = 1; i < 40; i++)
    assert.equal(price(model, k, false, i), Math.round(p.cost * 1.15 ** i));
  const margin =
    suggested(p.out) * p.qty -
    p.inputs.reduce((sum, [i, n]) => sum + base[i] * n, 0);
  assert(margin > 0);
  payback[Number(factory)].push((Math.ceil(p.cost / margin) * p.minutes) / 60);
}
assert(Math.min(...payback[0]) > 12);
assert(Math.max(...payback[0]) < Math.min(...payback[1]));
console.log(
  "Recovery hours at suggested prices",
  payback.map((a) => [Math.min(...a), Math.max(...a)]),
);
for (const [k, minutes] of [
  [20, 120],
  [16, 30],
  [18, 30],
  [21, 40],
  [26, 20],
  [27, 20],
  [28, 200],
  [30, 140],
  [17, 300],
  [24, 400],
  [31, 70],
  [32, 50],
])
  assert.equal(buildTime(model, k), minutes * minute);
assert.equal(
  buildTime(model, 19),
  minute * (5 + (plans[19].cost - 100000) / 10000),
);
buy(model, 6, 10);
assert(invest(model, 16, false, start));
assert(!invest(model, 16, false, start));
const restored = migrate(
  JSON.parse(JSON.stringify(model)),
  start + 10 * minute,
);
const site = restored.production.sites[16],
  job = site.job!;
tick(restored, start + 10 * minute);
assert.equal(job.end, start + 30 * minute);
assert(!accelerate(restored, 16, job, false, start + 10 * minute));
assert(accelerate(restored, 16, job, true, start + 10 * minute));
assert.equal(job.end, start + 20 * minute);
assert(!accelerate(restored, 16, job, true, start + 10 * minute));
tick(restored, job.end - 1);
assert.equal(site.units.length, 0);
assert.equal(restored.stock[6], 10);
assert.deepEqual(tick(restored, job.end).completed, [16]);
assert.equal(site.units.length, 1);
assert.equal(buildTime(restored, 16), 32 * minute);
tick(restored, job.end + 5 * minute);
assert.equal(restored.stock[18], 1);
assert(invest(restored, 16, true, restored.production.clock));
const upgraded = site.job!.end;
assert.equal(upgraded - restored.production.clock, 3 * minute);
tick(restored, upgraded);
assert.equal(site.rank, 2);
assert.equal(buildTime(restored, 16, true), 5 * minute);
assert.equal(site.units[0], 0);
assert.equal(restored.stock[6], 8);
tick(restored, upgraded + 4 * minute);
assert.equal(restored.stock[18], 2);
assert(invest(restored, 16, false, restored.production.clock));
tick(restored, restored.production.clock + 4 * minute);
assert.equal(restored.stock[18], 3);
assert.equal(site.units.length, 1);
tick(restored, site.job!.end);
assert.equal(site.units.length, 2);
