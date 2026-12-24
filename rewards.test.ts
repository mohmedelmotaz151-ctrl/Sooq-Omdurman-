import assert from "node:assert/strict";
import { base, cap, fresh, next } from "./src/game";
import { accelerate, invest, migrate, minute, plans } from "./src/projects";
import {
  adLeft,
  cashReward,
  grantCashReward,
  grantRequestReward,
  grantStockReward,
  stockRewardQty,
} from "./src/rewards";
const start = 1_800_000_000_000;

// 1) Stock boost: value-capped quantity, capacity respected, 3/day cap.
const g = fresh();
assert.equal(stockRewardQty(g, 0), 3); // sugar: floor(200/55)
assert.equal(stockRewardQty(g, 5), 5); // peanuts: capped at 5
assert.equal(stockRewardQty(g, 8), 1); // soap: expensive, 1 unit
assert.equal(grantStockReward(g, 0), 3);
assert.equal(g.stock[0], 3);
assert.equal(g.value[0], 3 * base[0]);
assert.equal(grantStockReward(g, 0), 3);
assert.equal(grantStockReward(g, 0), 3);
assert.equal(grantStockReward(g, 0), 0); // daily cap reached
assert.equal(adLeft(g, "stock"), 0);
g.stock[1] = cap(g);
next(g); // new day resets caps
assert.equal(adLeft(g, "stock"), 3);
assert.equal(grantStockReward(g, 1), 0); // storage full, no use consumed
assert.equal(adLeft(g, "stock"), 3);

// 4) Cash reward scales with level, 3/day cap.
const rich = fresh();
assert.equal(cashReward(rich), 100);
rich.xp = 40;
assert.equal(cashReward(rich), 260);
const before = rich.cash;
for (let i = 0; i < 3; i++) assert.equal(grantCashReward(rich), 260);
assert.equal(rich.cash, before + 780);
assert.equal(grantCashReward(rich), 0);

// 2) Out-of-stock customer request: grants exactly the shortfall.
const shop = fresh();
shop.phase = "open";
shop.id = 0;
shop.q = 3;
shop.stock[0] = 1;
assert.equal(grantRequestReward(shop), 2);
assert.equal(shop.stock[0], 3);
assert.equal(grantRequestReward(shop), 0); // request now fulfilable
shop.stock[0] = 0;
shop.q = 2;
for (let i = 0; i < 2; i++) {
  assert.equal(grantRequestReward(shop), 2);
  shop.stock[0] = 0;
}
assert.equal(grantRequestReward(shop), 0); // 3/day cap reached
shop.phase = "prep";
shop.ads.day = 0;
assert.equal(grantRequestReward(shop), 0); // only during open shop

// 3) Construction halving (existing 1.6 placement): once per job, only
// when the reward was earned.
const builder = fresh();
builder.xp = 40;
builder.cash = 900000;
builder.production.clock = start;
const tahini = plans.findIndex((p) => p.name === "مصنع طحينة");
assert(invest(builder, tahini, false, start));
const job = builder.production.sites[tahini].job!;
assert(job && job.end - job.start >= 5 * minute);
assert(!accelerate(builder, tahini, job, false, start)); // not earned
assert.equal(job.end - job.start >= 5 * minute, true);
const endBefore = job.end;
assert(accelerate(builder, tahini, job, true, start));
assert.equal(job.end, start + Math.ceil((endBefore - start) / 2));
assert(!accelerate(builder, tahini, job, true, start)); // once per job

// Old saves without ads/building fields migrate safely.
const legacy = JSON.parse(JSON.stringify(fresh()));
delete legacy.ads;
const migrated = migrate(legacy, start);
assert.equal(adLeft(migrated, "cash"), 3);
console.log("rewarded placements passed");
