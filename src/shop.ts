import type { Game } from "./game";
export const shops = [
  "",
  "دكان صغير",
  "دكان الحي",
  "محل تجاري",
  "سوق مصغر",
  "مركز تجاري",
];
export const expansion = [0, 5000, 20000, 75000, 250000];
export const minutes = [0, 10, 20, 40, 80];
export const rents = [0, 65, 110, 190, 320, 520];
export const running = [0, 25, 40, 70, 105, 160];
export const specialty = (g: Game) => [20, 21, 26, 30].slice(0, g.shop - 1);
export const titles = [
  "رفوف إضافية",
  "مخزن أكبر",
  "ثلاجة",
  "لافتة مزخرفة",
  "مروحة وتكييف",
  "إضاءة",
  "مساعد بائع",
  "صبي توصيل",
  "ميزان دقيق",
  "دفتر ديون منظم",
  "علاقات تجار الجملة",
  "عربة نقل",
  "كاميرا مراقبة",
  "ركن قهوة وشاي",
  "واجهة زجاجية",
  "مولد كهرباء",
];
export const costs = [
  650, 800, 950, 550, 450, 600, 1700, 1400, 800, 850, 1800, 1100, 950, 1300,
  1800, 1700,
];
export const unlock = [1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 2, 2, 3, 3, 3];
export const rank = (g: Game, i: number) =>
  g.up.filter((x) => x === i).length + Number(i === 1);
export const maxRank = (i: number) => (i < 2 ? 10 : 5);
export const cost = (g: Game, i: number) =>
  Math.round(costs[i] * 1.6 ** (rank(g, i) - Number(i === 1)));
export const upkeep = (i: number, n: number) =>
  [0, 0, 4, 0, 3, 2, 22, 9, 0, 0, 0, 3, 1, 4, 4, 3][i] * n;
export const dailyCost = (g: Game) =>
  running[g.shop] + titles.reduce((a, _, i) => a + upkeep(i, rank(g, i)), 0);
export const slots = (g: Game) => 2 * g.shop + 2 * rank(g, 0);
export const cap = (g: Game) => 20 * rank(g, 1) + 5 * (g.shop - 1);
export const guests = (g: Game) =>
  4 * (g.shop - 1) + 2 * rank(g, 3) + rank(g, 14);
export const curve = (n: number) => [0, 4, 7, 9, 11, 12][n];
export const cooling = (n: number) => [0, 5, 9, 12, 14, 16][n];
export const cut = (n: number) => [0, 7, 13, 18, 22, 25][n];
export const discount = (n: number) => [0, 3, 5, 7, 8, 9][n];
export const promptPay = (n: number) => [60, 75, 85, 92, 97, 100][n];
export const protection = (n: number) => [0, 35, 60, 80, 92, 100][n];
export const bonus = (n: number) => [0, 5, 9, 12, 14, 16][n];
export const batch = (g: Game) => 10 + 10 * rank(g, 11);
export const effective = (g: Game, i: number) =>
  g.outage && (i === 2 || i === 5) ? 0 : rank(g, i);
export const workTime = (g: Game) =>
  (g.day === 1 ? 100 : 135) +
  22 * (g.shop - 1) +
  5 * guests(g) +
  Math.max(0, effective(g, 5) - 2) * 10;
export const shipping = (g: Game) => (g.day === 1 ? 0 : 5 - rank(g, 11));
export const wholesale = (g: Game, i: number) =>
  Math.round((g.prices[i] * (100 - discount(rank(g, 10)) + shipping(g))) / 100);
export const delivery = (g: Game) =>
  g.deliveryOrder ? bonus(rank(g, 7)) * (g.q + Number(g.extra >= 0)) : 0;
export const assisted = (g: Game) =>
  !g.credit &&
  !g.bag &&
  g.helped < rank(g, 6) * 2 &&
  g.left <= 2 + rank(g, 6) &&
  g.stock[g.id] >= g.q &&
  (g.extra < 0 || g.stock[g.extra] > 0);
export function improve(g: Game, i: number) {
  if (
    g.phase !== "prep" ||
    !titles[i] ||
    rank(g, i) >= maxRank(i) ||
    (g.shop < unlock[i] && !rank(g, i)) ||
    g.cash < cost(g, i)
  )
    return false;
  g.cash -= cost(g, i);
  g.up.push(i);
  if (i === 3) g.rep = Math.min(100, g.rep + 3);
  return true;
}
export function expand(g: Game, now = Date.now()) {
  if (
    g.phase !== "prep" ||
    g.shop >= 5 ||
    g.expanding ||
    g.cash < expansion[g.shop]
  )
    return false;
  g.cash -= expansion[g.shop];
  g.expanding = {
    start: now,
    end: now + minutes[g.shop] * 60000,
    boosted: false,
  };
  return true;
}
export function speed(
  g: Game,
  job: Game["expanding"],
  earned: boolean,
  now = Date.now(),
) {
  if (!earned || !job || job !== g.expanding || job.boosted || now >= job.end)
    return false;
  job.end = now + Math.ceil((job.end - now) / 2);
  job.boosted = true;
  return true;
}
export function completeShop(g: Game, now: number) {
  if (!g.expanding || g.expanding.end > now) return false;
  g.shop = Math.min(5, g.shop + 1);
  g.expanding = null;
  return true;
}
export function milestones(g: Game) {
  return [
    ["رقِّ دكانك للمستوى الثاني", g.shop, 2, 350],
    ["امتلك 6 رفوف", slots(g), 6, 200],
    ["وظّف مساعد بائع", rank(g, 6), 1, 250],
  ] as const;
}
export function claimShop(g: Game, i: number) {
  const [, value, needed, reward] = milestones(g)[i];
  if (value < needed || g.shopPrizes.includes(i)) return false;
  g.shopPrizes.push(i);
  g.cash += reward;
  return true;
}
