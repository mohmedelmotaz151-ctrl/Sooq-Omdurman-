import { base, names, cap, lvl, fresh, removeStock, type Game } from "./game";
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
  cost: number,
  level: number,
  inputs: Input[] = [],
  qty = 1,
  alternative?: number,
): Plan {
  return { name, out, minutes, cost, level, inputs, qty, alternative };
}
export const plans = [
  plan("مزرعة قصب سكر", 0, 5, 1250, 1),
  plan("مزرعة سمسم", 6, 5, 1400, 1),
  plan("مزرعة فول سوداني", 5, 5, 1050, 1),
  plan("مزرعة ذرة", 3, 5, 1150, 1),
  plan("مزرعة شاي", 1, 6, 1750, 1),
  plan("مزرعة بن", 2, 7, 2050, 2),
  plan("بستان نخيل", 4, 6, 1600, 2),
  plan("حديقة بهارات", 7, 6, 1700, 2),
  plan("معصرة بذور", 9, 10, 4550, 3),
  plan("منحل", 10, 8, 3200, 2),
  plan("مزرعة كركديه", 11, 6, 1900, 2),
  plan("بستان عرديب", 12, 6, 1600, 2),
  plan("مصنع نسيج صغير", 13, 8, 3600, 3),
  plan("ورشة أحذية", 14, 10, 4600, 3),
  plan("حديقة زهور عطرية", 15, 9, 4350, 4),
  plan("بستان فواكه", 16, 7, 2450, 5),
  plan("مصنع طحينة", 18, 5, 1900, 1, [[6, 2]]),
  plan("مصنع حلاوة طحينية", 19, 7, 3200, 2, [
    [18, 1],
    [0, 1],
  ]),
  plan("معصرة دكوة", 20, 5, 1500, 1, [[5, 2]]),
  plan("معصرة زيت", 9, 7, 2450, 2, [[5, 3]], 1, 6),
  plan("مصنع صابون", 8, 8, 3300, 2, [[9, 2]], 2),
  plan("مطحنة ذرة", 21, 5, 1600, 1, [[3, 2]]),
  plan("مصنع دبس", 22, 7, 2800, 2, [[4, 3]]),
  plan("ورشة تمر محشو", 23, 8, 3450, 3, [
    [4, 2],
    [6, 1],
  ]),
  plan("محمصة قهوة", 24, 9, 4100, 3, [
    [2, 2],
    [7, 1],
  ]),
  plan("مصنع تعبئة شاي", 25, 8, 3800, 3, [
    [1, 2],
    [7, 1],
  ]),
  plan("مصنع عصير كركديه", 26, 7, 3350, 2, [
    [11, 2],
    [0, 1],
  ]),
  plan("مصنع عصير عرديب", 27, 7, 3100, 2, [
    [12, 2],
    [0, 1],
  ]),
  plan("مصنع مربى", 28, 8, 4250, 5, [
    [16, 2],
    [0, 1],
  ]),
  plan("مصنع حلوى العسل والتمر", 29, 9, 4400, 3, [
    [10, 1],
    [4, 2],
  ]),
  plan(
    "مصنع حلويات",
    17,
    6,
    2600,
    5,
    [
      [0, 2],
      [6, 1],
    ],
    1,
    5,
  ),
  plan("مشغل خياطة", 30, 10, 4900, 3, [[13, 2]]),
  plan("مصنع بخور", 31, 9, 4600, 4, [
    [15, 1],
    [7, 1],
  ]),
  plan("مصنع خلطات", 32, 8, 3500, 3, [[7, 3]]),
];
export type Site = {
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
  if (!data || ![1, 2].includes(data.version)) return start;
  const g: Game = {
    ...start,
    ...data,
    version: 2,
    production: data.version === 2 ? data.production : start.production,
  };
  for (const key of ["stock", "value", "prices", "sell"] as const)
    g[key] = start[key].map((v, i) => data[key]?.[i] ?? v);
  return g;
}
export function price(g: Game, k: number, upgrade = false) {
  const s = g.production.sites[k],
    p = plans[k];
  return Math.round(
    p.cost *
      (upgrade
        ? 0.65 * s.rank * (1 + 0.3 * (s.units.length - 1))
        : 1.15 ** s.units.length),
  );
}
export const duration = (p: Plan, s: Site) => (p.minutes - s.rank + 1) * minute;
export function invest(g: Game, k: number, upgrade = false, now = Date.now()) {
  const p = plans[k],
    s = g.production.sites[k],
    cost = price(g, k, upgrade);
  if (
    g.phase !== "prep" ||
    lvl(g) < p.level ||
    cost > g.cash ||
    !Number.isSafeInteger(cost)
  )
    return false;
  if (upgrade && (!s.units.length || s.rank >= 3)) return false;
  if (!upgrade && s.units.length >= 40) return false;
  g.cash -= cost;
  if (upgrade) {
    const before = duration(p, s);
    s.rank++;
    s.units = s.units.map((t) =>
      t > 0 ? Math.round((t * duration(p, s)) / before) : t,
    );
  } else s.units.push(Math.min(0, g.production.clock - now));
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
  const e = g.production,
    added = base.map(() => 0);
  const elapsed = Math.max(0, now - e.clock);
  const span = Math.min(480 * minute, elapsed);
  const active = plans
    .map((_, i) => i)
    .filter((i) => e.sites[i].units.length && !e.sites[i].paused);
  const blocked = active.map((k) => reason(g, k));
  let cursor = Math.max(e.clock, now - span);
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
      for (const t of s.units) if (t < limit) step = Math.min(step, limit - t);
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
  e.clock = Math.max(e.clock, now);
  return {
    added,
    stopped: active.filter((k, j) => !blocked[j] && reason(g, k)),
    elapsed,
  };
}
