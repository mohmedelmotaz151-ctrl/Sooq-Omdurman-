export const names =
  "سكر،شاي،بن،ذرة،تمر،فول سوداني،سمسم،بهارات،صابون،زيت،عسل،كركديه،عرديب،قماش،أحذية،عطور،فواكه،حلويات".split(
    "،",
  );
export const base = [
  55, 80, 95, 45, 70, 40, 60, 75, 35, 90, 140, 85, 65, 160, 220, 200, 110, 120,
];
export const upgrades = [
  "رفوف إضافية",
  "مخزن أكبر",
  "ثلاجة",
  "لافتة مزخرفة",
  "مروحة",
  "إضاءة",
  "مساعد بائع",
  "صبي توصيل",
];
export const costs = [650, 800, 950, 550, 450, 600, 1700, 1400];
export const effects = [
  "رفّان جديدان",
  "سعة ٤٠ لكل صنف",
  "تحمي الفواكه والحلويات",
  "زبونان إضافيان",
  "٥ ثوانٍ للصبر",
  "سمعة إضافية مع البيع",
  "يخدم المتأخرين تلقائياً",
  "٥ جنيهات إضافية لكل وحدة",
];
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
    version: 1,
    cash: 5000,
    day: 1,
    rep: 40,
    xp: 0,
    event: 0,
    phase: "prep",
    prices: [50, 80, 106, 45, 62, 40, 65, 64, 39, 90, ...base.slice(10)],
    stock: base.map(() => 0),
    value: base.map(() => 0),
    sell: base.map((n) => Math.round(n * 1.55)),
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
  };
}
export type Game = ReturnType<typeof fresh>;
export const lvl = (g: Game) => Math.min(5, 1 + Math.floor(g.xp / 10));
export const count = (g: Game) => [0, 10, 13, 15, 16, 18][lvl(g)];
export const cap = (g: Game) => (g.up.includes(1) ? 40 : 20);
export const slots = (g: Game) => (g.up.includes(0) ? 4 : 2);
export const profit = (g: Game) =>
  g.d.sales - g.d.cost - g.d.expense - g.d.rent;
export function buy(g: Game, i: number, n: number) {
  const p = g.prices[i] * n;
  if (
    g.phase != "prep" ||
    i >= count(g) ||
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
export const patience = (g: Game) => 16 + (g.up.includes(4) ? 5 : 0);
const pick = (a: number[]) => a[Math.floor(Math.random() * a.length)];
export function arrive(g: Game) {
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
  g.q = Math.min(Math.max(1, g.stock[g.id]), 1 + Math.floor(Math.random() * 3));
  if (g.day === 1 && !g.visitors) g.q = 1;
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
        (g.up.includes(3) ? 2 : 0) +
        (g.event === 1 ? 4 : g.event === 4 ? -3 : 0);
  g.time = g.day === 1 ? 100 : 135;
  arrive(g);
}
export const total = (g: Game) => g.sell[g.id] * g.q;
export const offer = (g: Game) =>
  Math.round(Math.min(total(g) * 0.8, base[g.id] * 1.34 * g.q));
export const middle = (g: Game) => Math.round(total(g) * 0.91);
export function pack(g: Game) {
  if (!g.stock[g.id]) return finish(g, 0);
  if (g.day === 1 && g.visitors === 0) g.bag = true;
  else if (
    g.visitors === 1 ||
    Math.random() < 0.29 ||
    g.sell[g.id] > base[g.id] * 1.7
  )
    g.deal = true;
  else return finish(g, total(g));
  return "";
}
export function finish(g: Game, p: number) {
  const i = g.id,
    d = g.d;
  if (p && g.stock[i] >= g.q) {
    const c = Math.round((g.value[i] * g.q) / g.stock[i]);
    g.value[i] -= c;
    g.stock[i] -= g.q;
    p += g.up.includes(7) ? 5 * g.q : 0;
    g.cash += p;
    d.sales += p;
    d.cost += c;
    d.happy++;
    g.week++;
    g.xp++;
    if (!i) d.sugar += g.q;
    g.rep = Math.min(
      100,
      g.rep + (g.left > 8 ? 2 : 1) + Number(g.up.includes(5)),
    );
  } else {
    p = 0;
    d.angry++;
    g.rep = Math.max(0, g.rep - 3);
  }
  g.visitors++;
  g.phase = "exit";
  return p ? "شكراً يا زول!  +" + p : "الزبون زعل ومشى";
}
export function close(g: Game) {
  g.phase = "report";
  g.d.rent = Math.min(65, g.cash);
  g.cash -= g.d.rent;
  g.d.expense = Math.min(25, g.cash);
  g.cash -= g.d.expense;
  if (!g.up.includes(2))
    for (const i of [16, 17]) {
      const n = Math.floor(g.stock[i] / 4);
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
