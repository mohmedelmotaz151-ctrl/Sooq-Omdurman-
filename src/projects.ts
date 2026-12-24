import { completeShop } from "./shop";
import {
  suggested,
  base,
  names,
  cap,
  lvl,
  fresh,
  removeStock,
  type Game,
} from "./game";
export const minute = 60000;
type Input = [number, number];
type Plan = {
  name: string;
  out: number;
  qty: number;
  minutes: number;
  cost: number;
  level: number;
  inputs: Input[];
  alternative?: number;
};
function plan(
  name: string,
  out: number,
  minutes: number,
  level: number,
  inputs: Input[] = [],
  qty = 1,
  alternative?: number,
): Plan {
  return {
    name,
    out,
    minutes,
    get cost() {
      return inputs.length ? factoryCost(this) : primaryCost(suggested(out));
    },
    level,
    inputs,
    qty,
    alternative,
  };
}
export const plans = [
  plan("مزرعة قصب سكر", 0, 5, 1),
  plan("مزرعة سمسم", 6, 5, 1),
  plan("مزرعة فول سوداني", 5, 5, 1),
  plan("مزرعة ذرة", 3, 5, 1),
  plan("مزرعة شاي", 1, 6, 1),
  plan("مزرعة بن", 2, 7, 2),
  plan("بستان نخيل", 4, 6, 2),
  plan("حديقة بهارات", 7, 6, 2),
  plan("معصرة بذور", 9, 10, 3),
  plan("منحل", 10, 8, 2),
  plan("مزرعة كركديه", 11, 6, 2),
  plan("بستان عرديب", 12, 6, 2),
  plan("مصنع نسيج صغير", 13, 8, 3),
  plan("ورشة أحذية", 14, 10, 3),
  plan("حديقة زهور عطرية", 15, 9, 4),
  plan("بستان فواكه", 16, 7, 5),
  plan("مصنع طحينة", 18, 5, 1, [[6, 2]]),
  plan("مصنع حلاوة طحينية", 19, 7, 2, [
    [18, 1],
    [0, 1],
  ]),
  plan("معصرة دكوة", 20, 5, 1, [[5, 2]]),
  plan("معصرة زيت", 9, 7, 2, [[5, 3]], 1, 6),
  plan("مصنع صابون", 8, 8, 2, [[9, 2]], 2),
  plan("مطحنة ذرة", 21, 5, 1, [[3, 2]]),
  plan("مصنع دبس", 22, 7, 2, [[4, 3]]),
  plan("ورشة تمر محشو", 23, 8, 3, [
    [4, 2],
    [6, 1],
  ]),
  plan("محمصة قهوة", 24, 9, 3, [
    [2, 2],
    [7, 1],
  ]),
  plan("مصنع تعبئة شاي", 25, 8, 3, [
    [1, 2],
    [7, 1],
  ]),
  plan("مصنع عصير كركديه", 26, 7, 2, [
    [11, 2],
    [0, 1],
  ]),
  plan("مصنع عصير عرديب", 27, 7, 2, [
    [12, 2],
    [0, 1],
  ]),
  plan("مصنع مربى", 28, 8, 5, [
    [16, 2],
    [0, 1],
  ]),
  plan("مصنع حلوى العسل والتمر", 29, 9, 3, [
    [10, 1],
    [4, 2],
  ]),
  plan(
    "مصنع حلويات",
    17,
    6,
    5,
    [
      [0, 2],
      [6, 1],
    ],
    1,
    5,
  ),
  plan("مشغل خياطة", 30, 10, 3, [[13, 2]]),
  plan("مصنع بخور", 31, 9, 4, [
    [15, 1],
    [7, 1],
  ]),
  plan("مصنع خلطات", 32, 8, 3, [[7, 3]]),
];
export function primaryCost(value: number) {
  return Math.max(10000, 500 * Math.round((10000 + (value - 50) * 150) / 500));
}
// Group identical product values; material count adds a small premium within each band.
function factoryCost(p: Plan) {
  const industrial = plans.filter((a) => a.inputs.length);
  const values = [...new Set(industrial.map((a) => suggested(a.out)))].sort(
    (a, b) => a - b,
  );
  const rank = values.indexOf(suggested(p.out)),
    max = values.length - 1;
  const inputs = p.inputs.reduce((v, [, q]) => v + q, 0);
  const premium =
    rank === 0 || rank === max
      ? 0
      : Math.min(5000, 2500 * (inputs - 2) + 2500 * (p.inputs.length - 1));
  return 100000 + Math.round((40 * rank) / max) * 5000 + premium;
}
export type Construction = {
  start: number;
  end: number;
  upgrade: boolean;
  boosted: boolean;
};
export type Site = {
  job?: Construction;
  units: number[];
  rank: number;
  paused: boolean;
  last: number;
};
export function economy(now = Date.now()) {
  return {
    clock: now,
    sites: plans.map((): Site => ({
      units: [],
      rank: 1,
      paused: false,
      last: 0,
    })),
    made: base.map(() => 0),
    prizes: [false, false, false],
  };
}
export function migrate(data: any, now = Date.now()): Game {
  const start = fresh();
  start.production.clock = now;
  if (!data || ![1, 2, 3].includes(data.version)) return start;
  const g: Game = {
    ...start,
    ...data,
    version: 3,
    production: data.production ?? start.production,
  };
  for (const key of ["stock", "value", "prices", "sell"] as const)
    g[key] = start[key].map((v, i) => data[key]?.[i] ?? v);
  if (!g.ads || typeof g.ads !== "object")
    g.ads = { day: g.day, stock: 0, cash: 0, request: 0, build: 0 };
  return g;
}
export function owned(s: Site) {
  return s.units.length + Number(!!s.job && !s.job.upgrade);
}
export function price(g: Game, k: number, upgrade = false, offset = 0) {
  const s = g.production.sites[k];
  return Math.round(
    plans[k].cost * (upgrade ? s.rank / 2 : 1.15 ** (owned(s) + offset)),
  );
}
const customMinutes: Partial<Record<number, number>> = {
  8: 120,
  18: 30,
  20: 30,
  21: 40,
  26: 20,
  27: 20,
  28: 200,
  17: 140,
  19: 300,
  24: 400,
  30: 70,
  31: 50,
};
export function buildTime(g: Game, k: number, upgrade = false) {
  const p = plans[k],
    s = g.production.sites[k];
  if (!p.inputs.length) return 0;
  return Math.round(
    minute *
      (upgrade
        ? 3 + 2 * (s.rank - 1)
        : (customMinutes[p.out] ?? 5 + (p.cost - 100000) / 10000) +
          2 * owned(s)),
  );
}
export const duration = (p: Plan, s: Site) => (p.minutes - s.rank + 1) * minute;
function complete(p: Plan, s: Site, upgrade: boolean) {
  if (!upgrade) {
    s.units.push(0);
    return;
  }
  const before = duration(p, s);
  s.rank++;
  s.units = s.units.map((t) =>
    Math.min(duration(p, s), Math.round((t * duration(p, s)) / before)),
  );
}
export function invest(g: Game, k: number, upgrade = false, now = Date.now()) {
  const p = plans[k],
    s = g.production.sites[k],
    cost = price(g, k, upgrade);
  if (
    g.phase !== "prep" ||
    s.job ||
    lvl(g) < p.level ||
    cost > g.cash ||
    cost <= 0 ||
    !Number.isSafeInteger(cost)
  )
    return false;
  if (upgrade ? !s.units.length || s.rank >= 3 : s.units.length >= 40)
    return false;
  if (now > g.production.clock) tick(g, now);
  g.cash -= cost;
  const wait = buildTime(g, k, upgrade);
  if (wait) {
    const start = Math.max(g.production.clock, now);
    s.job = { start, end: start + wait, upgrade, boosted: false };
  } else complete(p, s, upgrade);
  return true;
}
export function accelerate(
  g: Game,
  k: number,
  job: Construction,
  earned: boolean,
  now = Date.now(),
) {
  const at = Math.max(now, g.production.clock);
  if (
    !earned ||
    job !== g.production.sites[k].job ||
    job.boosted ||
    job.end <= at
  )
    return false;
  job.end = at + Math.ceil((job.end - at) / 2);
  job.boosted = true;
  return true;
}
export function free(g: Game, i: number) {
  const reserve =
    g.phase === "open"
      ? i === g.id
        ? g.q
        : i === g.extra
          ? 1
          : 0
      : ["siren", "official"].includes(g.phase) && g.visit === 3 && g.gift === i
        ? 1
        : 0;
  return Math.max(0, g.stock[i] - reserve);
}
export function materials(g: Game, p: Plan): Input[] {
  return p.inputs.map(([i, n], j) => [
    p.alternative !== undefined &&
    j === p.inputs.length - 1 &&
    free(g, i) < n &&
    free(g, p.alternative) >= n
      ? p.alternative
      : i,
    n,
  ]);
}
export function reason(g: Game, k: number) {
  const p = plans[k],
    s = g.production.sites[k];
  if (s.job?.upgrade || (!s.units.length && s.job)) return "قيد الإنشاء";
  if (s.paused) return "متوقف يدوياً";
  if (g.stock[p.out] + p.qty > cap(g)) return "المخزن ممتلئ";
  const lack = materials(g, p).find(([i, n]) => free(g, i) < n);
  if (lack)
    return (
      "متوقف: ينقص " +
      names[lack[0]] +
      (p.alternative != null && lack[0] === p.inputs.at(-1)?.[0]
        ? " أو " + names[p.alternative]
        : "")
    );
  return "";
}
export const products = (g: Game) =>
  plans
    .filter(
      (p, k) =>
        p.out >= 18 && (g.production.sites[k].units.length || g.stock[p.out]),
    )
    .map((p) => p.out);
export function goals(g: Game) {
  const n = (industrial: boolean) =>
    plans.reduce(
      (a, p, k) =>
        a +
        (!!p.inputs.length === industrial
          ? g.production.sites[k].units.length
          : 0),
      0,
    );
  return [
    { title: "ابنِ أول مزرعة", value: n(false), target: 1, bonus: 120 },
    {
      title: "اصنع 10 طحينة",
      value: g.production.made[18],
      target: 10,
      bonus: 350,
    },
    { title: "امتلك 3 مصانع", value: n(true), target: 3, bonus: 500 },
  ];
}
export function redeem(g: Game, k: number) {
  const task = goals(g)[k];
  if (g.production.prizes[k] || task.value < task.target) return false;
  g.production.prizes[k] = true;
  g.cash += task.bonus;
  return true;
}
// Each unit has its own cycle. Finished cycles wait for space and inputs.
export function tick(g: Game, now = Date.now()) {
  let expanded = false;
  const e = g.production,
    added = base.map(() => 0);
  const elapsed = Math.max(0, now - e.clock);
  const span = Math.min(480 * minute, elapsed);
  const stops = new Set<number>();
  const completed: number[] = [];
  const end = Math.max(now, e.clock);
  let cursor = Math.max(e.clock, now - span);
  function finishJobs() {
    if (completeShop(g, cursor)) expanded = true;
    e.sites.forEach((s, k) => {
      if (!s.job || s.job.end > cursor) return;
      complete(plans[k], s, s.job.upgrade);
      delete s.job;
      completed.push(k);
    });
  }
  finishJobs();
  while (true) {
    let until = Math.min(end, g.expanding?.end ?? end);
    for (const s of e.sites) if (s.job) until = Math.min(until, s.job.end);
    run(cursor, until);
    cursor = until;
    finishJobs();
    if (cursor >= end) break;
  }
  e.clock = end;
  return { expanded, added, completed, elapsed, stopped: [...stops] };
  function run(cursor: number, now: number) {
    const active = plans
      .map((_, i) => i)
      .filter((i) => e.sites[i].units.length && !e.sites[i].paused);
    const blocked = active.map((k) => reason(g, k));

    function deliver() {
      // A downstream factory may free space for an earlier ready unit.
      // Every successful pass clears at least one completed cycle.
      let changed;
      do {
        changed = false;
        for (const k of active) {
          const p = plans[k],
            s = e.sites[k],
            limit = duration(p, s);
          for (let j = 0; j < s.units.length; j++) {
            if (s.units[j] < limit) continue;
            if (reason(g, k)) break;
            for (const [i, n] of materials(g, p))
              g.value[p.out] += removeStock(g, i, n);
            g.stock[p.out] += p.qty;
            e.made[p.out] += p.qty;
            added[p.out] += p.qty;
            changed = true;
            s.units[j] = 0;
            s.last = cursor;
          }
        }
      } while (changed);
    }
    deliver();
    // Replay one minute at a time, splitting only at a completion boundary.
    while (cursor < now && active.length) {
      let step = Math.min(minute, now - cursor);
      const running = active.filter((k) => !reason(g, k));
      if (!running.length) break;
      for (const k of running) {
        const s = e.sites[k],
          limit = duration(plans[k], s);
        for (const t of s.units)
          if (t < limit) step = Math.min(step, limit - t);
      }
      for (const k of running) {
        const s = e.sites[k],
          limit = duration(plans[k], s);
        for (let j = 0; j < s.units.length; j++)
          s.units[j] = Math.min(limit, s.units[j] + step);
      }
      cursor += step;
      deliver();
    }
    active.forEach((k, j) => {
      if (!blocked[j] && reason(g, k)) stops.add(k);
    });
  }
}
