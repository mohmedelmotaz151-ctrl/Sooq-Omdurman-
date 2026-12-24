import { base, cap, lvl, type Game } from "./game";

// Optional rewarded-ad placements. Every grant below is applied only after
// the ad layer reports the earned-reward event; these helpers just decide
// the reward size, enforce daily caps, and mutate the game once granted.
// Caps are per game day and keep the economy intact: at most 3 stock
// boosts, 3 out-of-stock rescues and 3 cash rewards a day (plus the
// existing once-a-day double-profit reward and the once-per-construction
// halving in projects.ts/shop.ts).
export const adCaps = { stock: 3, cash: 3, request: 3 } as const;
export type AdKind = keyof typeof adCaps;

export function adUses(g: Game, kind: AdKind) {
  if (!g.ads || g.ads.day !== g.day)
    g.ads = { day: g.day, stock: 0, cash: 0, request: 0, build: 0 };
  return g.ads[kind];
}
export const adLeft = (g: Game, kind: AdKind) =>
  Math.max(0, adCaps[kind] - adUses(g, kind));

// 1) Increase a product's quantity: roughly 200 جنيه of goods, so cheap
// staples gain more units than expensive ones, never above storage cap.
export const stockRewardQty = (g: Game, i: number) =>
  Math.min(
    cap(g) - g.stock[i],
    Math.max(1, Math.min(5, Math.floor(200 / base[i]))),
  );
export function grantStockReward(g: Game, i: number) {
  const qty = stockRewardQty(g, i);
  if (qty <= 0 || !adLeft(g, "stock")) return 0;
  g.stock[i] += qty;
  g.value[i] += qty * base[i]; // valued at cost so report profit stays real
  g.ads.stock++;
  return qty;
}

// 2) Customer asked for something not in storage: grant exactly the
// requested quantity so the sale can proceed.
export const requestShortfall = (g: Game) =>
  g.phase === "open" && !g.deal && !g.credit && !g.bag
    ? Math.max(0, g.q - g.stock[g.id])
    : 0;
export function grantRequestReward(g: Game) {
  const qty = Math.min(requestShortfall(g), cap(g) - g.stock[g.id]);
  if (qty <= 0 || qty < requestShortfall(g) || !adLeft(g, "request"))
    return 0;
  g.stock[g.id] += qty;
  g.value[g.id] += qty * base[g.id];
  g.ads.request++;
  return qty;
}

// 4) Financial reward, scaled with shop level.
export const cashReward = (g: Game) => 100 + 40 * (lvl(g) - 1);
export function grantCashReward(g: Game) {
  if (!adLeft(g, "cash")) return 0;
  const amount = cashReward(g);
  g.cash += amount;
  g.ads.cash++;
  return amount;
}

