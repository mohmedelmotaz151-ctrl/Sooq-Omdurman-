import {
  rank,
  cap,
  slots,
  guests,
  effective,
  cooling,
  workTime,
  wholesale,
  delivery,
  promptPay,
  protection,
  curve,
  cut,
  dailyCost,
  rents,
  specialty,
} from "./shop";
export { cap, slots, costs } from "./shop";
import { economy } from "./projects";
export const names =
  "سكر،شاي،بن،ذرة،تمر،فول سوداني،سمسم،بهارات،صابون،زيت،عسل،كركديه،عرديب،قماش،أحذية،عطور،فواكه،حلويات،طحينة،حلاوة طحينية،دكوة،دقيق ذرة،دبس تمر،تمر محشو فاخر،قهوة محمصة فاخرة،شاي بهارات معلب،عصير كركديه معلب،عصير عرديب معلب،مربى فواكه،حلوى فاخرة،جلابية جاهزة،بخور سوداني،خلطة بهارات فاخرة".split(
    "،",
  );
export const base = [
  55, 80, 95, 45, 70, 40, 60, 75, 285, 225, 140, 85, 65, 160, 220, 200, 110,
  225, 175, 310, 120, 135, 290, 285, 365, 320, 310, 255, 375, 390, 445, 380,
  315,
];
export const suggested = (i: number) => Math.round(base[i] * 1.55);
export const events = [
  "صباح هادئ في السوق",
  "زحمة الجمعة • زبائن أكثر",
  "نقص السكر • سعر أعلى",
  "وصول شحنة • خصم الجملة",
  "مطر خفيف • زبائن أقل",
  "رمضان • طلب على التمر",
  "قرب العيد • قماش وحلويات",
];
const daily = () => ({
  sales: 0,
  cost: 0,
  happy: 0,
  angry: 0,
  rent: 0,
  expense: 0,
  sugar: 0,
  claimed: false,
  double: false,
});
export function fresh() {
  return {
    version: 3,
    shop: 1,
    expanding: null as null | { start: number; end: number; boosted: boolean },
    shopPrizes: [] as number[],
    helped: 0,
    outage: false,
    deliveryOrder: false,
    bulk: false,
    loss: "",
    production: economy(),
    person: 0,
    scalePrice: 200,
    credit: false,
    credited: 0,
    collected: 0,
    debts: [] as { person: number; amount: number; due: number }[],
    extra: -1,
    packed: -1,
    visit: 0,
    fee: 0,
    gift: -1,
    notice: "",
    cash: 5000,
    day: 1,
    rep: 40,
    xp: 0,
    event: 0,
    phase: "prep",
    prices: [50, 80, 106, 45, 62, 40, 65, 64, 285, 225, ...base.slice(10)],
    stock: base.map(() => 0),
    value: base.map(() => 0),
    sell: base.map((_, i) => suggested(i)),
    shelf: [] as number[],
    up: [] as number[],
    week: 0,
    weekly: false,
    login: "",
    d: daily(),
    id: 0,
    q: 1,
    left: 20,
    time: 100,
    deal: false,
    bag: false,
    visitors: 0,
    limit: 8,
    rescue: false,
    // Optional rewarded-ad placements used today (reset by game day).
    ads: { day: 1, stock: 0, cash: 0, request: 0, build: 0 },
  };
}
export type Game = ReturnType<typeof fresh>;
export const lvl = (g: Game) =>
  Math.max(g.shop, Math.min(5, 1 + Math.floor(g.xp / 10)));
export const count = (g: Game) => [0, 10, 13, 15, 16, 18][lvl(g)];
export const profit = (g: Game) =>
  g.d.sales - g.d.cost - g.d.expense - g.d.rent;
export function buy(g: Game, i: number, n: number) {
  const p = wholesale(g, i) * n;
  if (
    g.phase != "prep" ||
    !Number.isSafeInteger(n) ||
    !Number.isInteger(i) ||
    i < 0 ||
    (i >= count(g) && !specialty(g).includes(i)) ||
    n <= 0 ||
    p > g.cash ||
    g.stock[i] + n > cap(g)
  )
    return false;
  g.cash -= p;
  g.stock[i] += n;
  g.value[i] += p;
  return true;
}
export function rescue(g: Game) {
  if (g.cash >= 350 || g.rescue || g.phase != "prep") return;
  g.stock[0] = Math.min(cap(g), g.stock[0] + 12);
  g.rescue = true;
}
const people = [
  "عثمان",
  "سلمى",
  "حمزة",
  "حبوبة آمنة",
  "عم إدريس",
  "سعاد",
  "عادل",
  "ريم",
];
export function customerName(id: number) {
  if (id < 8) return people[id];
  const first = [
    "مريم",
    "ياسر",
    "هدى",
    "خالد",
    "ندى",
    "طارق",
    "فاطمة",
    "مصطفى",
    "سمية",
    "حسن",
    "عائشة",
    "زين",
  ];
  const family = [
    "الطيب",
    "إبراهيم",
    "حماد",
    "بشير",
    "عباس",
    "صالح",
    "عبد الله",
    "عمر",
    "حامد",
    "مختار",
    "أحمد",
  ];
  return (
    first[(id - 8) % first.length] +
    " " +
    family[Math.floor((id - 8) / first.length) % family.length]
  );
}
export const firm = (g: Game) => g.person % 6 === 1;
export const rushed = (g: Game) => g.person % 6 === 2;
export const patience = (g: Game) =>
  (rushed(g) ? 8 : 16) + cooling(rank(g, 4)) + rank(g, 13);
const pick = (a: number[]) => a[Math.floor(Math.random() * a.length)];
export function arrive(g: Game) {
  g.credit = false;
  // A new customer leads each day, then existing customers rotate.
  g.person =
    g.day === 1
      ? g.visitors
      : g.visitors === 0
        ? g.day + 6
        : (g.day * 3 + g.visitors - 1) % (g.day + 6);
  if (g.visitors === 4 && g.person < 8) g.person = 4;
  if (g.debts.some((d) => d.person === g.person)) g.person = 0;

  const available = g.shelf.filter((i) => g.stock[i]);
  const seasonal = g.shelf.filter((i) =>
    g.event === 5 ? i === 4 : g.event === 6 && [13, 17].includes(i),
  );
  g.id = pick(
    g.day === 1 && !g.visitors
      ? [g.shelf[0]]
      : seasonal.length && Math.random() < 0.55
        ? seasonal
        : available.length && Math.random() < 0.87
          ? available
          : g.shelf,
  );
  if (
    available.some((i) => i >= 18) &&
    available.includes(g.id) &&
    !seasonal.length
  ) {
    const weighted = available.flatMap((i) =>
      Array(Math.max(1, Math.round(8 / Math.sqrt(base[i] / 55)))).fill(i),
    );
    g.id = pick(weighted);
  }
  if (g.visitors === 0 && g.day === 1) g.id = available[0];
  if (g.visitors % 6 === 3) {
    const hidden = base
      .slice(0, count(g))
      .map((_, j) => j)
      .filter((j) => !g.shelf.includes(j));
    const stored = hidden.filter((j) => g.stock[j] > 0);
    if (hidden.length) g.id = pick(stored.length ? stored : hidden);
  }
  g.q = Math.min(Math.max(1, g.stock[g.id]), 1 + Math.floor(Math.random() * 3));
  if (g.day === 1 && !g.visitors) g.q = 1;
  if (g.id >= 18) g.q = 1;
  g.bulk = g.shop === 5 && g.visitors % 8 === 6;
  if (g.bulk) g.q = Math.min(Math.max(1, g.stock[g.id]), 8);
  else if (g.day > 1 && g.stock[g.id] && g.id < 18)
    g.q = Math.min(
      g.stock[g.id],
      g.q +
        Number(g.shop >= 4) +
        Number(Math.random() < curve(rank(g, 13)) * 0.04),
    );
  g.deliveryOrder = rank(g, 7) > 0 && Math.random() < rank(g, 7) * 0.12;
  const other = available.filter((j) => j !== g.id);
  g.packed = -1;
  g.extra =
    other.length &&
    g.stock[g.id] &&
    g.shelf.includes(g.id) &&
    (g.visitors === 2 ||
      (g.visitors > 3 && Math.random() < (g.shop >= 3 ? 0.54 : 0.32)))
      ? pick(other)
      : -1;
  g.left = patience(g);
  g.deal = false;
  g.bag = false;
}
export function openShop(g: Game) {
  if (!g.shelf.some((i) => g.stock[i])) return;
  g.phase = "open";
  g.limit =
    g.day === 1
      ? 8
      : 11 +
        Math.floor(g.rep / 20) +
        guests(g) +
        (g.event === 1 ? 4 : g.event === 4 ? -3 : 0);
  g.time = workTime(g);
  if (g.debts.some((d) => d.due <= g.day)) g.phase = "repay";
  else arrive(g);
}
export function collect(g: Game) {
  const index = g.debts.findIndex((d) => d.due <= g.day);
  if (g.phase !== "repay" || index < 0) return;
  const [due] = g.debts.splice(index, 1);
  g.cash += due.amount;
  g.collected += due.amount;
  if (!g.debts.some((d) => d.due <= g.day)) {
    g.phase = "open";
    arrive(g);
  }
}
export const total = (g: Game) => g.sell[g.id] * g.q + (g.sell[g.extra] ?? 0);
export const offer = (g: Game) =>
  Math.round(
    Math.min(
      total(g) * (0.8 + rank(g, 8) * 0.02),
      (base[g.id] * g.q + (base[g.extra] ?? 0)) * (1.34 + rank(g, 8) * 0.03),
    ),
  );
export const middle = (g: Game) =>
  Math.round(total(g) * (0.91 + rank(g, 8) * 0.01));
export const highPrice = (g: Game) =>
  [g.id, g.extra].some((j) => j >= 0 && g.sell[j] > base[j] * 1.7);
export function pack(g: Game, item = g.id) {
  if (
    g.phase !== "open" ||
    g.deal ||
    g.bag ||
    item < 0 ||
    item === g.packed ||
    !(item === g.id || item === g.extra)
  )
    return "";
  if (g.extra >= 0 && g.packed < 0) {
    g.packed = item;
    return "";
  }
  if (!g.stock[g.id]) return finish(g, 0);
  if (g.day === 1 && g.visitors === 0) g.bag = true;
  else if (
    (g.person === 4 || (g.person >= 8 && g.person % 6 === 4)) &&
    !g.debts.some((d) => d.person === g.person)
  )
    g.credit = true;
  else if (firm(g) || g.visitors === 1 || Math.random() < 0.29 || highPrice(g))
    g.deal = true;
  else return finish(g, total(g));
  return "";
}
export function bargain(g: Game, k: number) {
  if (!g.deal || g.phase !== "open") return "";
  const accepted =
    k === 0 ||
    (!firm(g) &&
      Math.random() <
        0.02 * rank(g, 8) + (k === 1 ? 0.82 : highPrice(g) ? 0.18 : 0.49));
  return finish(g, accepted ? [offer(g), middle(g), total(g)][k] : 0);
}
export function finish(g: Game, p: number) {
  const i = g.id,
    d = g.d;
  if (g.phase !== "open") return "";
  if (p && g.stock[i] >= g.q && (g.extra < 0 || g.stock[g.extra] >= 1)) {
    d.cost += removeStock(g, i, g.q);
    if (g.extra >= 0) {
      d.cost += removeStock(g, g.extra, 1);
      if (g.extra === 0) d.sugar++;
    }
    p += delivery(g);
    if (g.credit) {
      g.debts.push({
        person: g.person,
        amount: p,
        due:
          g.day +
          (g.day === 1 || Math.random() * 100 < promptPay(rank(g, 9))
            ? 1
            : Math.max(2, 5 - rank(g, 9))),
      });
      g.credited += p;
    } else g.cash += p;
    d.sales += p;

    d.happy++;
    g.week++;
    g.xp++;
    if (!i) d.sugar += g.q;
    g.rep = Math.min(100, g.rep + (g.left > 8 ? 2 : 1) + effective(g, 5));
  } else {
    p = 0;
    d.angry++;
    g.rep = Math.max(0, g.rep - 3);
  }
  g.visitors++;
  g.phase = "exit";
  if (p && g.credit) return "اتسجّل بالدّين • " + p + " ج";
  return p ? "شكراً يا زول!  +" + p : "الزبون زعل ومشى";
}
export function close(g: Game) {
  g.phase = "report";
  g.d.rent = Math.min(rents[g.shop], g.cash);
  g.cash -= g.d.rent;
  const upkeep = Math.min(dailyCost(g), g.cash);
  g.d.expense += upkeep;
  g.cash -= upkeep;
  if (
    g.day > 1 &&
    Math.random() < 0.12 &&
    Math.random() * 100 >= protection(rank(g, 12))
  ) {
    const i = g.stock.findIndex((n) => n > 2);
    if (i >= 0) {
      g.d.expense += removeStock(g, i, 1);
      g.loss = "فقدان وحدة من " + names[i];
    }
  }
  for (const i of [16, 17]) {
    const n = Math.floor((g.stock[i] * (25 - cut(effective(g, 2)))) / 100);
    if (n) {
      const c = Math.round((g.value[i] * n) / g.stock[i]);
      g.stock[i] -= n;
      g.value[i] -= c;
      g.d.expense += c;
    }
  }
}
export function next(g: Game) {
  g.day++;
  g.helped = 0;
  g.loss = "";
  g.outage =
    g.day >= 4 &&
    Math.random() < 0.13 &&
    Math.random() * 100 >= protection(rank(g, 15));
  g.collected = 0;
  g.credited = 0;
  g.credit = false;
  g.notice = "";
  g.visit = 0;
  g.phase = "prep";
  g.d = daily();
  g.visitors = 0;
  g.rescue = false;
  if (g.day % 7 === 1) {
    g.week = 0;
    g.weekly = false;
  }
  g.event = g.day % 7 === 0 ? 1 : pick([0, 2, 3, 4, 5, 6]);
  g.prices = base.map((b, i) =>
    Math.round(
      b *
        (g.event === 2 && !i
          ? 1.25
          : g.event === 3
            ? 0.8
            : 0.82 + 0.36 * Math.random()),
    ),
  );
}

export function removeStock(g: Game, i: number, q: number) {
  const c = Math.round((g.value[i] * q) / g.stock[i]);
  g.stock[i] -= q;
  g.value[i] -= c;
  return c;
}
export const officials = ["", "المحلية", "الضرائب", "شرطي"];
export function advance(g: Game) {
  if (g.phase !== "exit") return;
  if (g.visitors >= g.limit || g.time <= 0) return close(g);
  if (g.visitors === 5) {
    const goods = base.map((_, j) => j).filter((j) => g.stock[j] > 0);
    g.visit = 1 + ((g.day - 1) % 3);
    if (g.visit === 3 && !goods.length) g.visit = 2;
    g.gift = g.visit === 3 ? pick(goods) : -1;
    g.fee = [0, 100, 150, 0][g.visit];
    g.phase = "siren";
  } else {
    g.phase = "open";
    arrive(g);
  }
}
export function decide(g: Game, accept: boolean) {
  if (g.phase !== "official" && g.phase !== "scale") return;
  const scale = g.phase === "scale";
  if (!accept) {
    if (scale) return;
    if (g.visit === 1) {
      g.phase = "scale";
      g.scalePrice = pick(
        [140, 160, 180, 200, 220, 240, 260, 280, 300].filter(
          (p) => p !== g.scalePrice,
        ),
      );
      g.fee = Math.min(g.cash, g.scalePrice);
      return;
    }
    g.notice = officials[g.visit] + " • أُغلق الدكان حتى الغد لرفض الطلب";
    close(g);
    return;
  }
  if (g.cash < g.fee) return;
  if (g.visit === 3) {
    if (!g.stock[g.gift]) return;
    const cost = removeStock(g, g.gift, 1);
    g.d.expense += cost;
    g.notice = "شرطي • " + names[g.gift] + " مجاناً بتكلفة " + cost + " ج";
  } else {
    g.cash -= g.fee;
    g.d.expense += g.fee;
    g.notice =
      (scale ? "شراء ميزان جديد" : officials[g.visit]) + " • " + g.fee + " ج";
  }
  g.phase = "open";
  arrive(g);
}
