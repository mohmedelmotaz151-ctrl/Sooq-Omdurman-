import { useState, useEffect } from "react";
import {
  Store,
  ShelvingUnit,
  Warehouse,
  Snowflake,
  Signpost,
  Fan,
  Lightbulb,
  UserRound,
  Truck,
  Scale,
  Notebook,
  Handshake,
  ShoppingCart,
  Camera,
  Coffee,
  PanelsTopLeft,
  Zap,
  ArrowUpCircle,
  Timer,
  Check,
} from "lucide-react";
import { type Game, names } from "./game";
import {
  shops,
  rents,
  minutes,
  expansion,
  titles,
  rank,
  maxRank,
  cost,
  unlock,
  upkeep,
  cap,
  slots,
  dailyCost,
  guests,
  improve,
  expand,
  speed,
  curve,
  cooling,
  cut,
  promptPay,
  bonus,
  discount,
  protection,
  milestones,
  claimShop,
} from "./shop";
import { rewarded, rewardedAvailable } from "./ads";
const icons = [
  ShelvingUnit,
  Warehouse,
  Snowflake,
  Signpost,
  Fan,
  Lightbulb,
  UserRound,
  Truck,
  Scale,
  Notebook,
  Handshake,
  ShoppingCart,
  Camera,
  Coffee,
  PanelsTopLeft,
  Zap,
];
const money = (v: number) => v.toLocaleString("en-US") + " ج";
function effect(g: Game, i: number, n: number) {
  return [
    () => 2 * g.shop + 2 * n + " رفوف",
    () => 20 * n + 5 * (g.shop - 1) + " وحدة لكل صنف",
    () => "تلف يومي " + (25 - cut(n)) + "٪",
    () => 2 * n + " زبائن إضافيين و" + 3 * n + " سمعة إجمالاً",
    () => (n >= 3 ? "تكييف" : "مروحة") + " • صبر إضافي " + cooling(n) + " ث",
    () => n + " سمعة لكل بيع و" + Math.max(0, n - 2) * 10 + " ث إضافية",
    () => n * 2 + " طلبات عند بقاء " + (n ? 2 + n : 0) + " ث",
    () => bonus(n) + " ج للوحدة • توصيل " + 12 * n + "٪ من الطلبات",
    () => "عرض حتى " + (80 + 2 * n) + "٪ • ثقة إضافية " + 2 * n + "٪",
    () =>
      "سداد غداً " +
      promptPay(n) +
      "٪ • خلال " +
      (n === 5 ? 1 : Math.max(2, 5 - n)) +
      " أيام",
    () => "خصم " + discount(n) + "٪",
    () => "نقل " + (5 - n) + "٪ • دفعة " + (10 + n * 10) + " وحدات",
    () => "منع " + protection(n) + "٪ من الفقد",
    () => "صبر إضافي " + n + " ث • طلب أكبر " + 4 * curve(n) + "٪",
    () => n + " زبائن عابرين يومياً",
    () => "حماية من الانقطاع " + protection(n) + "٪",
  ][i]();
}
type Props = { g: Game; change: () => void };
export function ShopGoals({ g, change }: Props) {
  return (
    <>
      <h3>تطوير الدكان</h3>
      {milestones(g).map(([title, value, goal, reward], i) => (
        <article key={i}>
          <Store />
          <section>
            {title}
            <small>
              {Math.min(value, goal)} من {goal}
            </small>
          </section>
          <button
            disabled={value < goal || g.shopPrizes.includes(i)}
            onClick={() => {
              if (claimShop(g, i)) change();
            }}
          >
            {g.shopPrizes.includes(i) ? "استلمت" : "+" + money(reward)}
          </button>
        </article>
      ))}
    </>
  );
}
function Construction({ g, change }: Props) {
  const job = g.expanding!;
  const [now, set] = useState(Date.now),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const secs = Math.ceil(Math.max(0, job.end - now) / 1000);
  return (
    <div className="extension">
      <b>
        <Timer size={18} /> التوسعة مستمرة •{" "}
        <b dir="ltr">
          {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
        </b>
      </b>
      <progress
        aria-label="تقدم توسعة الدكان"
        max={job.end - job.start}
        value={Math.max(0, now - job.start)}
      />
      <small>الدكان يعمل أثناء التوسعة</small>
      {job.boosted ? (
        <small>تم اختصار نصف الوقت المتبقي</small>
      ) : (
        rewardedAvailable && (
          <button
            disabled={busy}
            onClick={async () => {
              wait(true);
              try {
                const r = await rewarded();
                if (speed(g, job, r.earned)) {
                  set(Date.now());
                  change();
                } else say(r.message || "انتهت التوسعة");
              } catch {
                say("تعذّر تحميل الإعلان");
              } finally {
                wait(false);
              }
            }}
          >
            إعلان اختياري • اختصر نصف الوقت
          </button>
        )
      )}
      {msg && <small>{msg}</small>}
    </div>
  );
}
export function ShopPanel({ g, change }: Props) {
  const l = g.shop,
    price = expansion[l],
    after = { ...g, shop: l + 1 };
  return (
    <div className="develop">
      <div className="storeTop">
        <div className="storeName">
          <Store size={32} />
          <b>{shops[l]}</b>
          <span>{l} من 5</span>
        </div>
        <div className="storeStats">
          <div>
            {g.up.length}
            <small>ترقية</small>
          </div>
          <div>
            +{guests(g)}
            <small>زبون يومياً</small>
          </div>
          <div>
            {money(rents[l] + dailyCost(g))}
            <small>التكلفة اليومية</small>
          </div>
        </div>
        <small>
          {slots(g)} رفوف • {cap(g)} لكل صنف • إيجار {money(rents[l])} ضمن
          التكلفة
        </small>
        {l < 5 ? (
          <div className="nextStore">
            <b>التوسعة إلى {shops[l + 1]}</b>
            <small>
              {slots(after)} رفوف • {cap(after)} لكل صنف • 4 زبائن إضافيين
            </small>
            <small>
              جملة {names[[20, 21, 26, 30][l - 1]]} • إيجار{" "}
              {money(rents[l + 1])} وتشغيل {money(dailyCost(after))}
            </small>
            {g.expanding ? (
              <Construction g={g} change={change} />
            ) : (
              <>
                <button
                  className="gold"
                  disabled={g.cash < price}
                  onClick={() => {
                    if (expand(g)) change();
                  }}
                >
                  توسعة • {money(price)} • {minutes[l]} د
                </button>
                {g.cash < price && <small>ينقصك {money(price - g.cash)}</small>}
              </>
            )}
          </div>
        ) : (
          <b>اكتملت جميع التوسعات</b>
        )}
      </div>
      <h2>ترقيات الدكان</h2>
      {titles.map((title, i) => {
        const Icon = icons[i],
          n = rank(g, i),
          max = maxRank(i),
          full = n === max,
          locked = l < unlock[i] && !n,
          p = cost(g, i);
        return (
          <article key={i} className="upgradeCard">
            <div className="storeName">
              <Icon />
              <b>{title}</b>
              <span>
                {n} من {max}
              </span>
            </div>
            <progress aria-label={title} value={n} max={max} />
            <div>الآن • {effect(g, i, n)}</div>
            {!full && (
              <div className="benefit">التالي • {effect(g, i, n + 1)}</div>
            )}
            {upkeep(i, 1) > 0 && (
              <small>
                {i === 6 || i === 7 ? "الأجر" : "التشغيل"} يومياً{" "}
                {money(upkeep(i, n))}
                {!full && " ← " + money(upkeep(i, n + 1))}
              </small>
            )}
            <div className="buyUpgrade">
              {full ? (
                <b>
                  <Check /> أعلى مستوى
                </b>
              ) : (
                <>
                  <button
                    disabled={locked || p > g.cash}
                    onClick={() => {
                      if (improve(g, i)) change();
                    }}
                  >
                    <ArrowUpCircle size={18} />
                    ترقية • {money(p)}
                  </button>
                  <small>
                    {locked && "يفتح مع " + shops[unlock[i]] + " "}
                    {p > g.cash && "ينقصك " + money(p - g.cash)}
                  </small>
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Rack({
  g,
  children,
  live = false,
}: {
  g: Game;
  children: React.ReactNode[];
  live?: boolean;
}) {
  const sections = Math.max(1, g.shop - 1);
  const size = Math.ceil(children.length / sections);
  const [active, select] = useState(() =>
    live ? Math.max(0, Math.floor(g.shelf.indexOf(g.id) / size)) : 0,
  );
  const groups = Array.from({ length: sections }, (_, i) =>
    children.slice(i * size, (i + 1) * size),
  ).filter((row) => row.length);
  const current = Math.min(active, groups.length - 1);
  return (
    <>
      {groups.length > 1 && (
        <div className="aisles">
          {groups.map((_, i) => {
            const requested =
              live &&
              [g.id, g.extra].some(
                (j) =>
                  j >= 0 &&
                  g.packed !== j &&
                  Math.floor(g.shelf.indexOf(j) / size) === i,
              );
            return (
              <button
                key={i}
                aria-pressed={current === i}
                onClick={() => select(i)}
              >
                قسم {i + 1}
                {requested ? " •" : ""}
              </button>
            );
          })}
        </div>
      )}
      <div className="choices rack" key={current}>
        {groups[current]}
      </div>
    </>
  );
}
