import { Souq3D } from "./Souq3D";
import { ShopPanel, ShopGoals, Rack } from "./ShopPanel";
import {
  rank,
  shops,
  workTime,
  assisted,
  delivery,
  specialty,
  wholesale,
  batch,
  shipping,
  effective,
} from "./shop";
import { patience } from "./game";

import { suggested } from "./game";
import { Projects, ProjectGoals } from "./ProjectPanel";
import {
  plans,
  tick,
  migrate,
  products,
  minute,
  duration,
  reason,
} from "./projects";
import { Factory } from "lucide-react";
import { useEffect, useReducer, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/alexandria";
import "./style.css";
import "./store.css";
import {
  Play,
  BookOpen,
  Settings,
  Volume2,
  VolumeX,
  Home,
  Store,
  Boxes,
  Hammer,
  Trophy,
  ShoppingBasket,
  Coins,
  Users,
  Sun,
  Clock,
  Star,
  PackageCheck,
  ArrowRight,
  HandCoins,
  Gift,
} from "lucide-react";
import { Goods, fetchCharacters } from "./art";
import {
  fresh,
  lvl,
  names,
  base,
  cap,
  count,
  slots,
  profit,
  buy,
  rescue,
  openShop,
  events,
  total,
  offer,
  middle,
  pack,
  finish,
  advance,
  decide,
  officials,
  bargain,
  firm,
  rushed,
  customerName,
  collect,
  close,
  next,
  type Game,
} from "./game";
import { wake, music, fx } from "./sound";
import { rewarded, rewardedAvailable, startAppOpenAd } from "./ads";
import {
  adLeft,
  cashReward,
  grantCashReward,
  grantRequestReward,
  grantStockReward,
  requestShortfall,
  stockRewardQty,
} from "./rewards";
const key = "orkeit.souq.v1",
  prefs = key + ".settings";
let saved = false,
  error = false;
function read(k: string) {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
}
const data = read(key);
let g: Game = migrate(data);
saved = [1, 2, 3].includes(data?.version);
const opt: boolean[] = read(prefs) || [true, true, true, false];
function save() {
  try {
    localStorage.setItem(prefs, JSON.stringify(opt));
    if (saved) localStorage.setItem(key, JSON.stringify(g));
  } catch {
    error = true;
  }
}
function sound(i: number) {
  if (opt[1] && !opt[3]) fx(i);
}
const tabs = ["الدكان", "الجملة", "المخزن", "الترقيات", "المهام", "المشاريع"],
  icons = [Store, ShoppingBasket, Boxes, Hammer, Trophy, Factory];
const areas = [
  "",
  "دكان الحارة",
  "سوق العطّارين",
  "سوق القماش",
  "سوق العطور",
  "السوق الكبير",
];
const format = (x: number) => x.toLocaleString("en-US");
export function start({
  Character,
  Buildings,
}: Awaited<ReturnType<typeof fetchCharacters>>) {
  function App() {
    const [, render] = useReducer((x) => x + 1, 0);
    const [page, go] = useState(-1),
      [msg, set] = useState(""),
      [qty, Q] = useState(5),
      [adBusy, setAdBusy] = useState(false),
      [adMsg, setAdMsg] = useState("");
    const d = g.d,
      i = g.id,
      tutorial = g.day === 1 && !g.visitors;
    const prep = g.phase === "prep",
      report = g.phase === "report",
      exit = g.phase === "exit",
      live = !prep && !report;
    const scale = g.phase === "scale",
      warning = g.phase === "siren",
      official = g.phase === "official";
    function respond(yes: boolean) {
      decide(g, yes);
      if (g.phase === "open") sound(0);
      else sound(4);
      refresh();
    }
    const due =
      g.phase === "repay" ? g.debts.find((x) => x.due <= g.day) : undefined;
    const ledger = (
      <>
        {g.credited > 0 && <small>من المبيعات بالآجل • {g.credited} ج</small>}
        {g.collected > 0 && <small>تحصيل ديون سابقة • {g.collected} ج</small>}
        {g.debts.map((x) => (
          <small key={x.person}>
            {customerName(x.person)} • {x.amount} ج • السداد يوم {x.due}
          </small>
        ))}
      </>
    );
    const minutes =
      480 +
      Math.floor(
        (600 + 15 * Math.max(0, effective(g, 5) - 2)) *
          Math.max(g.visitors / g.limit || 0, 1 - g.time / workTime(g)),
      );
    const today = new Date().toDateString();
    const [summary, showSummary] = useState(""),
      [toast, notify] = useState("");
    useEffect(() => {
      if (!toast) return;
      const t = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(t);
    }, [toast]);
    function pulse(away = false) {
      if (!saved) return;
      const upgrades = g.production.sites.map((s) => s.job?.upgrade);
      const { expanded, added, stopped, elapsed, completed } = tick(g);
      const lines = added.flatMap((n, j) => (n ? [names[j] + " × " + n] : []));
      const messages = stopped.map((k) => plans[k].name + " • " + reason(g, k));
      for (const k of completed)
        messages.unshift(
          "اكتمل " +
            (upgrades[k] ? "ترقية " : "إنشاء ") +
            plans[k].name +
            (reason(g, k) ? " • " + reason(g, k) : " وبدأ العمل"),
        );
      if (expanded) messages.unshift("اكتملت التوسعة • " + shops[g.shop]);
      if (away && elapsed > 0 && lines.length)
        showSummary([...lines, ...messages].join("، "));
      else if (messages.length || lines.length)
        notify(
          messages[0] ||
            "اكتمل الإنتاج • " +
              lines.slice(0, 2).join("، ") +
              (lines.length > 2 ? " …" : ""),
        );
    }
    useEffect(() => {
      function resume() {
        if (saved && !document.hidden) {
          pulse(true);
          save();
          render();
        }
      }
      function hide() {
        if (saved) {
          pulse();
          save();
        }
      }
      function visibility() {
        if (document.hidden) hide();
        else resume();
      }
      resume();
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("pagehide", hide);
      window.addEventListener("pageshow", resume);
      return () => {
        document.removeEventListener("visibilitychange", visibility);
        window.removeEventListener("pagehide", hide);
        window.removeEventListener("pageshow", resume);
      };
    }, []);
    useEffect(() => {
      if (
        !saved ||
        document.hidden ||
        (!g.expanding &&
          !g.production.sites.some((s) => s.units.length || s.job))
      )
        return;
      let delay = g.expanding
        ? Math.min(minute, g.expanding.end - g.production.clock)
        : minute;
      g.production.sites.forEach((s, k) => {
        if (s.job) delay = Math.min(delay, s.job.end - g.production.clock);
        if (s.units.length && !reason(g, k))
          delay = Math.min(delay, duration(plans[k], s) - Math.max(...s.units));
      });
      const t = setTimeout(
        () => {
          if (!document.hidden) {
            pulse();
            save();
            render();
          }
        },
        Math.max(20, delay + g.production.clock - Date.now()),
      );
      return () => clearTimeout(t);
    });
    function refresh() {
      pulse();

      save();
      render();
    }
    function result(s: string) {
      if (s) {
        set(s);
        sound(s.includes("+") ? 1 : s.includes("بالدّين") ? 2 : 4);
        if (opt[2]) navigator.vibrate?.(35);
      }
      refresh();
    }
    function enter() {
      saved = true;
      save();
      go(prep && !g.stock.some(Boolean) ? 1 : 0);
    }
    useEffect(() => {
      startAppOpenAd();
    }, []);
    useEffect(() => {
      const timer = setInterval(() => {
        if (opt[0] && !opt[3]) music();
      }, 480);
      return () => clearInterval(timer);
    }, []);
    useEffect(() => {
      if (summary || page !== 0 || !live || due || scale || official || adBusy)
        return;
      if (warning) sound(5);
      const timer = setInterval(
        () => {
          if (document.hidden) return;
          if (warning) {
            g.phase = "official";
            refresh();
            return;
          }
          if (g.phase === "exit") {
            advance(g);
            if (String(g.phase) === "open") sound(0);
            refresh();
            return;
          }
          if (g.day === 1 && (!g.visitors || (g.visitors === 1 && g.deal)))
            return;
          g.left--;
          g.time--;
          if (g.left <= 0 || g.time <= 0) result(finish(g, 0));
          else if (assisted(g)) {
            g.helped++;
            result(finish(g, offer(g)));
          } else refresh();
        },
        warning ? 1450 : exit ? 850 : 1000,
      );
      return () => clearInterval(timer);
    }, [page, live, exit, warning, scale, official, due, summary, adBusy]);
    // All rewarded placements are optional: nothing runs unless the player
    // taps, and the grant is applied only on the earned-reward event.
    async function runRewarded(apply: () => string) {
      if (adBusy) return;
      setAdBusy(true);
      setAdMsg("جارٍ تحميل الإعلان…");
      try {
        const result = await rewarded();
        if (result.earned) {
          const done = apply();
          setAdMsg(done);
          if (done) {
            sound(3);
            notify(done);
          }
        } else {
          const failure =
            result.message || "لم يكتمل الإعلان، فلم تُمنح المكافأة.";
          setAdMsg(failure);
          notify(failure);
        }
      } finally {
        setAdBusy(false);
        refresh();
      }
    }
    function claim(n: number, action: () => void) {
      action();
      g.cash += n;
      sound(3);
      refresh();
    }
    function change(j: number) {
      opt[j] = !opt[j];
      refresh();
    }
    const mute = (
      <button
        className="square"
        aria-label="كتم الصوت"
        onClick={() => change(3)}
      >
        {opt[3] ? <VolumeX /> : <Volume2 />}
      </button>
    );
    const nav = (
      <nav>
        {tabs.map((t, k) => {
          const Icon = icons[k];
          return (
            <button
              key={t}
              className={page === k ? "active" : ""}
              onClick={() => go(k)}
            >
              <Icon />
              {t}
            </button>
          );
        })}
      </nav>
    );
    const street = (
      <>
        <Buildings level={g.shop} />
        <div className="passers">
          {Array.from({ length: g.shop - 1 }, (_, k) => (
            <div key={k} style={{ left: [15, 85, 28, 72][k] + "%" }}>
              <Character n={k + 1} profile={k + 1} />
            </div>
          ))}
        </div>
      </>
    );
    const status = (
      <header>
        <div>
          <button
            aria-label="الرئيسية"
            className="square"
            onClick={() => go(-1)}
          >
            <Home />
          </button>
          <span>
            <Sun /> اليوم {g.day}
          </span>
          <span>
            <Clock />
            {report
              ? ["18:00", "18:15", "18:30", "18:45"][
                  Math.max(0, effective(g, 5) - 2)
                ]
              : prep
                ? "07:00"
                : Math.floor(minutes / 60) +
                  ":" +
                  String(minutes % 60).padStart(2, "0")}
          </span>
          {mute}
        </div>
        <div>
          <span>
            <Coins />
            {format(g.cash)} ج
          </span>
          <span>
            <Star fill="gold" />
            <b dir="ltr">{(g.rep / 20).toFixed(1)} / 5</b>
          </span>
          <span>
            <Users />
            {g.visitors}
          </span>
        </div>
      </header>
    );
    const guide = (
      <div className="note">
        {tutorial
          ? !g.stock.some(Boolean)
            ? "١ • اشترِ ٥ وحدات سكر و٥ شاي للبدء"
            : !g.shelf.length
              ? "٢ • من المخزن، ضع البضاعة على الرفوف"
              : "٣ • افتح الدكان واضغط على طلب الزبون"
          : events[g.event] + (g.outage ? " • انقطاع كهرباء اليوم" : "")}
      </div>
    );
    const rescueBtn = g.cash < 350 && !g.rescue && prep && (
      <button
        className="gold wide"
        onClick={() => {
          rescue(g);
          refresh();
          go(2);
        }}
      >
        <Gift />
        بضاعة إنقاذ مجانية • حتى ١٢ سكر
      </button>
    );
    const list = (
      page === 1 || page === 2
        ? [
            ...(page === 2 ? products(g) : specialty(g)),
            ...Array.from({ length: count(g) }, (_, i) => i),
          ]
        : []
    ).map((j) => {
      const name = names[j];
      const a = g.stock[j],
        p = wholesale(g, j),
        ratio = p / base[j],
        on = g.shelf.includes(j);
      const n = Math.min(qty, batch(g), cap(g) - a, Math.floor(g.cash / p));
      return (
        <article key={j}>
          <Goods i={j} />
          <section>
            <b>{name}</b>
            {page === 1 ? (
              <>
                <small
                  className={ratio < 0.92 ? "green" : ratio > 1.08 ? "red" : ""}
                >
                  {p} ج •{" "}
                  {ratio < 0.92 ? "↓ رخيص" : ratio > 1.08 ? "↑ غالي" : "عادي"}
                </small>
                <small>
                  المخزون {a} من {cap(g)}
                </small>
              </>
            ) : (
              <>
                <small>
                  {a} من {cap(g)} • مقترح {suggested(j)}
                </small>
                <div className="price">
                  {[-5, 5].map((v, k) => (
                    <button
                      key={k}
                      disabled={
                        (v < 0 && g.sell[j] + v < base[j]) ||
                        (v > 0 && g.sell[j] + v > base[j] * 2)
                      }
                      onClick={() => {
                        g.sell[j] = Math.max(base[j], g.sell[j] + v);
                        refresh();
                      }}
                    >
                      {k ? "+" : "−"}
                    </button>
                  ))}
                  <b>{g.sell[j]} ج</b>
                </div>
              </>
            )}
            {[16, 17].includes(j) && <small>سريع التلف</small>}
            {page === 2 && rewardedAvailable && (
              <button
                className="gold"
                disabled={
                  adBusy || !adLeft(g, "stock") || stockRewardQty(g, j) <= 0
                }
                onClick={() =>
                  runRewarded(() => {
                    const qty = grantStockReward(g, j);
                    return qty
                      ? "أُضيف " + names[j] + " × " + qty + " إلى المخزن"
                      : "";
                  })
                }
              >
                {!adLeft(g, "stock")
                  ? "مكافآت اليوم انتهت"
                  : stockRewardQty(g, j) <= 0
                    ? "المخزن ممتلئ"
                    : "+" + stockRewardQty(g, j) + " • إعلان مكافأة"}
              </button>
            )}
          </section>
          {page === 1 ? (
            <button
              disabled={!n}
              onClick={() => {
                buy(g, j, n);
                sound(2);
                refresh();
              }}
            >
              {!n ? (
                a === cap(g) ? (
                  "ممتلئ"
                ) : (
                  "رصيد قليل"
                )
              ) : (
                <>
                  شراء × {n}
                  <br />
                  {n * p} ج
                </>
              )}
            </button>
          ) : (
            <button
              disabled={!on && (!a || g.shelf.length >= slots(g))}
              className={on ? "gold" : ""}
              onClick={() => {
                g.shelf = on ? g.shelf.filter((x) => x !== j) : [...g.shelf, j];
                sound(2);
                refresh();
              }}
            >
              {on
                ? "إزالة"
                : !a
                  ? "فارغ"
                  : g.shelf.length >= slots(g)
                    ? "الرف ممتلئ"
                    : "ضع بالرف"}
            </button>
          )}
        </article>
      );
    });
    const tasks = (
      <>
        <h2>المهام والمكافآت</h2>
        <ProjectGoals
          g={g}
          change={() => {
            sound(3);
            refresh();
          }}
        />
        <ShopGoals g={g} change={refresh} />
        <div className="note">
          دفتر الديون • {g.debts.reduce((v, x) => v + x.amount, 0)} ج{ledger}
        </div>
        {rewardedAvailable && (
          <article>
            <Coins />
            <section>
              مكافأة مالية
              <small>اختياري • باقي اليوم {adLeft(g, "cash")} من ٣</small>
            </section>
            <button
              className="gold"
              disabled={adBusy || !adLeft(g, "cash")}
              onClick={() =>
                runRewarded(() => {
                  const amount = grantCashReward(g);
                  return amount ? "مكافأة مالية +" + amount + " ج" : "";
                })
              }
            >
              {adBusy
                ? "جارٍ التحميل…"
                : "+" + cashReward(g) + " ج • إعلان مكافأة"}
            </button>
          </article>
        )}
        {adMsg && page === 4 && <p className="note">{adMsg}</p>}
        {[
          [
            "هدية الدخول اليومية",
            today !== g.login,
            100,
            () => (g.login = today),
          ],
          [
            "اليوم • اخدم ٥ زبائن",
            d.happy >= 5 && !d.claimed,
            150,
            () => (d.claimed = true),
          ],
          [
            "الأسبوع • اخدم ٣٠ زبوناً",
            g.week >= 30 && !g.weekly,
            600,
            () => (g.weekly = true),
          ],
        ].map(([label, ready, n, fn], j) => (
          <article key={j}>
            <Gift />
            <section>
              {String(label)}
              <small>
                {[g.login === today, d.claimed, g.weekly][j]
                  ? "تم الاستلام"
                  : ["كل يوم حقيقي", d.happy + " من 5", g.week + " من 30"][j]}
              </small>
            </section>
            <button
              disabled={!ready}
              onClick={() => claim(Number(n), fn as () => void)}
            >
              +{String(n)} ج
            </button>
          </article>
        ))}
        <div className="note">
          المستوى {lvl(g)} • {areas[lvl(g)]}
          <br />
          {lvl(g) < 5
            ? "باقي " + (10 - (g.xp % 10)) + " زبائن لفتح " + areas[lvl(g) + 1]
            : "أصبحت من كبار التجار"}
          <br />
          اليوم {((g.day - 1) % 7) + 1} من الأسبوع
        </div>
      </>
    );
    return (
      <main
        onClickCapture={() => {
          if (
            saved &&
            (page === 5 ||
              g.expanding ||
              g.production.sites.some((s) => s.units.length || s.job))
          ) {
            pulse();
            save();
            render();
          }
        }}
        onPointerDown={wake}
        onKeyDown={wake}
      >
        {error && <div className="note">تعذّر الحفظ، تحقّق من مساحة الجهاز</div>}
        {page === -1 ? (
          <div className="menu">
            <div className="hero">
              {street}
              {mute}
              <h1>
                سوق
                <br />
                <strong>أم درمان</strong>
              </h1>
              <Character />
              <div className="produce">
                {[0, 4, 3, 7, 1, 9].map((j) => (
                  <Goods key={j} i={j} />
                ))}
              </div>
            </div>
            <div className="wood">
              <button
                className="play"
                onClick={() => {
                  if (saved) {
                    if (
                      !confirm(
                        "بدء لعبة جديدة يمحو الدكان الحالي. هل أنت متأكد؟",
                      )
                    )
                      return;
                    g = fresh();
                  }
                  enter();
                }}
              >
                <Play fill="white" />
                العب
              </button>
              <button className="gold" disabled={!saved} onClick={enter}>
                <Store />
                أكمل {saved ? "• اليوم " + g.day : ""}
              </button>
              <div>
                <button onClick={() => go(-2)}>
                  <BookOpen />
                  طريقة اللعب
                </button>
                <button onClick={() => go(-3)}>
                  <Settings />
                  الإعدادات
                </button>
              </div>
            </div>
          </div>
        ) : page < 0 ? (
          <div className="scroll">
            <button onClick={() => go(-1)}>
              <ArrowRight />
              الرئيسية
            </button>
            {page === -2 ? (
              <>
                <h2>طريقة اللعب</h2>
                {[
                  "اشترِ من سوق الجملة قبل فتح الدكان. راقب الأسعار واحتفظ بجزء من رأس المال.",
                  "اشترِ مشروعاً لإنتاج البضاعة تلقائياً. كل ترقية تختصر دقيقة. أوقف المصنع لحفظ المواد الخام. تجد الإنتاج في المخزن والمكافآت في المهام.",
                  "اختر صنفين في المخزن وضعهما على الرفّين. اضبط سعر الوحدة بأزرار الجمع والطرح.",
                  "افتح الدكان واضغط على صنف الطلب قبل انتهاء الصبر. تُعبّأ الكمية كاملة بلمسة واحدة.",
                  "بعض الزبائن يطلبون الآجل بعد تجهيز الطلب. راجع دفتر الديون في المهام واستلم المبلغ عند فتح الدكان غداً.",
                  "الزبون المستعجل صبره أقل، وصاحب السعر النهائي يرفض أي سعر آخر.",
                  "اقبل المفاصلة لضمان البيع أو جرّب الوسط. التمسّك بسعر مرتفع يزيد احتمال المغادرة.",
                  "ارفع سمعتك بالخدمة السريعة. كل ١٠ مبيعات تفتح مستوى حتى السوق الكبير. استلم المكافآت قبل اليوم التالي.",
                  "الإيجار ٦٥ والمصاريف ٢٥. يتلف ربع الفواكه والحلويات تقريباً دون ثلاجة. التقدم يُحفظ تلقائياً.",
                ].map((s, k) => (
                  <article key={k}>
                    {k + 1} • {s}
                  </article>
                ))}
              </>
            ) : (
              <>
                <h2>الإعدادات</h2>
                {["الموسيقى", "المؤثرات", "الاهتزاز"].map((s, j) => (
                  <article key={s}>
                    <section>{s}</section>
                    <button
                      className={opt[j] ? "" : "gold"}
                      onClick={() => change(j)}
                    >
                      {opt[j] ? "مفعّل" : "متوقف"}
                    </button>
                  </article>
                ))}
                <button
                  className="danger wide"
                  disabled={!saved}
                  onClick={() => {
                    if (
                      confirm(
                        "حذف كل تقدمك في سوق أم درمان نهائياً؟ لا يمكن التراجع.",
                      )
                    ) {
                      localStorage.removeItem(key);
                      saved = false;
                      g = fresh();
                      go(-1);
                    }
                  }}
                >
                  حذف التقدم
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {status}
            {page === 0 && due ? (
              <div className="live">
                <div className={"scene tier" + g.shop}>
                  {street}
                  <div className="awning" />
                  <div className="bubble">جيت أسدّد {due.amount} جنيه</div>
                  <Character profile={due.person} n={due.person} />
                </div>
                <div className="counter">
                  <h3>{customerName(due.person)} • سداد الدين</h3>
                  <button
                    className="wide"
                    onClick={() => {
                      collect(g);
                      sound(1);
                      refresh();
                    }}
                  >
                    استلم {due.amount} ج
                  </button>
                </div>
              </div>
            ) : page === 0 && (warning || official || scale) ? (
              <div className="live">
                <div className={"scene tier" + g.shop}>
                  {street}
                  <div className="awning" />
                  <div className="sign">
                    {warning
                      ? "🚨 زيارة مفاجئة"
                      : scale
                        ? "صودِر الميزان"
                        : officials[g.visit]}
                  </div>
                  {warning ? (
                    <div className="lights" />
                  ) : (
                    <div className="customer">
                      <Character n={7 + g.visit} mood="deal" />
                    </div>
                  )}
                </div>
                <div className="counter inspection">
                  {warning ? (
                    <h3>صوت صفّارة يقترب…</h3>
                  ) : scale ? (
                    <>
                      <h3>المحلية أخذت الميزان</h3>
                      <small>
                        لاستئناف البيع اشترِ ميزاناً جديداً بـ {g.scalePrice} ج
                      </small>
                      {g.fee < g.scalePrice && (
                        <small>
                          مساعدة طارئة تغطي {g.scalePrice - g.fee} ج
                        </small>
                      )}
                      <button
                        className="wide gold"
                        onClick={() => respond(true)}
                      >
                        شراء ميزان جديد • {g.fee} ج
                      </button>
                    </>
                  ) : (
                    <>
                      <h3>
                        {g.visit === 3
                          ? "أدّيني " + names[g.gift] + " × 1 مجاناً"
                          : (g.visit === 1 ? "رسوم المحلية" : "ضريبة الدكان") +
                            " • " +
                            g.fee +
                            " ج"}
                      </h3>
                      <div className="choices">
                        <button
                          disabled={g.fee > g.cash}
                          onClick={() => respond(true)}
                        >
                          {g.visit === 3
                            ? "أعطه مجاناً"
                            : g.fee > g.cash
                              ? "الرصيد لا يكفي"
                              : "ادفع " + g.fee + " ج"}
                        </button>
                        <button
                          className="danger"
                          onClick={() => respond(false)}
                        >
                          أرفض
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : page === 0 && live ? (
              <div className="live">
                <div className={"scene tier" + g.shop}>
                  {street}
                  <div className="awning" />
                  <div className="bubble">
                    {exit ? (
                      msg || "مع السلامة"
                    ) : (
                      <>
                        {" "}
                        {g.extra >= 0 && !g.deal ? (
                          <section className="basket">
                            {[i, g.extra].map((j) => (
                              <span key={j}>
                                <Goods i={j} />
                                {names[j]} × {j === i ? g.q : 1}{" "}
                                {g.packed === j ? "✓" : ""}
                              </span>
                            ))}
                            <small>الحساب {total(g)} ج</small>
                          </section>
                        ) : (
                          <>
                            <Goods i={i} />
                            <section>
                              {g.deal
                                ? "ممكن بـ " + offer(g) + " جنيه؟"
                                : names[i] + " × " + g.q}
                              <small>
                                {g.deal
                                  ? "سعرك " + total(g) + " ج"
                                  : "الحساب " + total(g) + " ج"}
                              </small>
                            </section>
                          </>
                        )}
                      </>
                    )}
                  </div>
                  <div
                    className={exit ? "leave" : "customer"}
                    key={g.visitors - Number(exit)}
                  >
                    <Character
                      n={g.person}
                      profile={g.person}
                      mood={
                        exit
                          ? msg.includes("+") || msg.includes("بالدّين")
                            ? ""
                            : "bad"
                          : g.deal
                            ? "deal"
                            : g.left < 6
                              ? "rush"
                              : ""
                      }
                    />
                    {exit && msg.includes("+") && (
                      <>
                        <PackageCheck />
                        <Coins className="payment" />
                      </>
                    )}
                  </div>
                </div>
                <div className="counter">
                  <label>
                    <span>
                      {customerName(g.person)}
                      {g.bulk ? " • جملة" : ""}
                      {g.deliveryOrder ? " • توصيل" : ""}
                      {rushed(g) ? " • مستعجل" : firm(g) ? " • سعر نهائي" : ""}
                    </span>{" "}
                    <progress
                      aria-label="صبر الزبون"
                      max={patience(g)}
                      value={g.left}
                    />{" "}
                    {g.left} ث
                  </label>
                  {g.credit ? (
                    <>
                      <h3>ممكن أسدّد بالآجل؟</h3>
                      <div className="choices credit">
                        <button
                          disabled={exit}
                          onClick={() => result(finish(g, total(g)))}
                        >
                          سجّل {total(g) + delivery(g)} ج
                        </button>
                        <button
                          disabled={exit}
                          onClick={() => result(finish(g, 0))}
                        >
                          ارفض الآجل
                        </button>
                      </div>
                    </>
                  ) : g.deal ? (
                    <>
                      <h3>المفاصلة</h3>
                      <div className="choices">
                        {["قبول", "سعر وسط", "تمسّك"].map((s, k) => (
                          <button
                            disabled={exit}
                            key={k}
                            onClick={() => result(bargain(g, k))}
                          >
                            {s}
                            <br />
                            {[offer(g), middle(g), total(g)][k]} ج
                          </button>
                        ))}
                      </div>
                      <small>
                        {firm(g)
                          ? "ده آخر سعر عندي"
                          : "السعر الأعلى قد يجعل الزبون يغادر"}
                      </small>
                    </>
                  ) : !g.shelf.includes(i) ? (
                    <div className="special">
                      <h3>{names[i]} خارج الرفوف</h3>
                      {g.stock[i] >= g.q ? (
                        <button
                          className="wide"
                          disabled={exit}
                          onClick={() => {
                            sound(2);
                            result(pack(g));
                          }}
                        >
                          أحضر من المخزن • متبقي {g.stock[i]}
                        </button>
                      ) : (
                        <>
                          <small>
                            غير متوفر في المخزن • اقترح بديلاً أو اعتذر
                          </small>
                          {rewardedAvailable && adLeft(g, "request") > 0 && (
                            <button
                              className="gold wide"
                              disabled={exit || adBusy}
                              onClick={() =>
                                runRewarded(() => {
                                  const qty = grantRequestReward(g);
                                  return qty
                                    ? "وصل " + names[i] + " × " + qty + "، جهّز الطلب"
                                    : "";
                                })
                              }
                            >
                              {adBusy
                                ? "جارٍ تحميل الإعلان…"
                                : "شاهد إعلاناً واحصل على " +
                                  names[i] +
                                  " × " +
                                  requestShortfall(g) +
                                  " الآن • إعلان مكافأة"}
                            </button>
                          )}
                          <div className="choices rack">
                            {g.shelf
                              .filter((j) => g.stock[j] > 0)
                              .map((j) => (
                                <button
                                  key={j}
                                  disabled={exit}
                                  onClick={() => {
                                    g.id = j;
                                    g.q = Math.min(g.q, g.stock[j]);
                                    g.deal = true;
                                    refresh();
                                  }}
                                >
                                  {names[j]}
                                </button>
                              ))}
                          </div>
                          <button
                            className="gold"
                            disabled={exit}
                            onClick={() => result(finish(g, 0))}
                          >
                            اعتذر للزبون
                          </button>
                        </>
                      )}
                    </div>
                  ) : g.bag ? (
                    <button
                      disabled={exit}
                      className="wide"
                      onClick={() => result(finish(g, total(g)))}
                    >
                      <HandCoins />٤ • اجمع {total(g)} جنيه
                    </button>
                  ) : (
                    <>
                      {rewardedAvailable &&
                        requestShortfall(g) > 0 &&
                        adLeft(g, "request") > 0 && (
                          <button
                            className="gold wide"
                            disabled={exit || adBusy}
                            onClick={() =>
                              runRewarded(() => {
                                const qty = grantRequestReward(g);
                                return qty
                                  ? "وصل " + names[i] + " × " + qty + "، جهّز الطلب"
                                  : "";
                              })
                            }
                          >
                            {adBusy
                              ? "جارٍ تحميل الإعلان…"
                              : "الكمية لا تكفي • شاهد إعلاناً واحصل على " +
                                names[i] +
                                " × " +
                                requestShortfall(g) +
                                " • إعلان مكافأة"}
                          </button>
                        )}
                      <h3>
                        {tutorial
                          ? "٣ • اضغط على " + names[i] + " لتجهيز الكيس"
                          : g.extra >= 0
                            ? g.packed < 0
                              ? "جهّز الصنفين"
                              : "باقي " + names[g.packed === i ? g.extra : i]
                            : "اختر بضاعة الزبون"}
                      </h3>
                      <Rack g={g} key={g.visitors} live>
                        {g.shelf.map((j) => (
                          <button
                            className="item"
                            key={j}
                            disabled={exit || g.packed === j}
                            onClick={() => {
                              if (i === j || g.extra === j) {
                                sound(2);
                                result(pack(g, j));
                              } else {
                                g.left = Math.max(1, g.left - 2);
                                sound(4);
                                refresh();
                              }
                            }}
                          >
                            <Goods i={j} />
                            {names[j]}
                            <small>متبقي {g.stock[j]}</small>
                          </button>
                        ))}
                      </Rack>
                    </>
                  )}
                </div>
              </div>
            ) : page === 0 && report ? (
              <div className="scroll">
                <div className="bill">
                  <Store size={44} />
                  <h2>حصيلة اليوم {g.day}</h2>
                  {ledger}
                  {g.loss && <p>{g.loss}</p>}
                  {g.helped > 0 && <p>خدم المساعد {g.helped} زبائن</p>}
                  {g.notice && <p className="note">{g.notice}</p>}
                  {[
                    "المبيعات",
                    "تكلفة البضاعة المباعة",
                    "الإيجار",
                    "المصروفات والتلف",
                    "صافي " + (profit(g) >= 0 ? "الربح" : "الخسارة"),
                  ].map((s, j) => (
                    <div key={s}>
                      {s}
                      <b>
                        {format(
                          [d.sales, d.cost, d.rent, d.expense, profit(g)][j],
                        )}{" "}
                        ج
                      </b>
                    </div>
                  ))}
                  <div>
                    <span>راضون {d.happy}</span>
                    <span>غاضبون {d.angry}</span>
                  </div>
                </div>
                {rewardedAvailable && profit(g) > 0 && !d.double && (
                  <>
                    <button
                      className="gold wide"
                      disabled={adBusy}
                      onClick={async () => {
                        if (adBusy) return;
                        const reportDay = g.day;
                        const reportData = d;
                        const reportProfit = profit(g);
                        setAdBusy(true);
                        setAdMsg("جارٍ تحميل الإعلان…");
                        try {
                          const result = await rewarded();
                          if (
                            result.earned &&
                            g.day === reportDay &&
                            g.d === reportData &&
                            g.phase === "report" &&
                            !reportData.double
                          ) {
                            setAdMsg("");
                            claim(
                              reportProfit,
                              () => (reportData.double = true),
                            );
                          } else if (result.earned) {
                            setAdMsg(
                              "اكتمل الإعلان بعد تغيّر التقرير، فلم تُضاعف أرباح يوم آخر.",
                            );
                          } else {
                            setAdMsg(
                              result.message ||
                                "لم يكتمل الإعلان، فلم تُضاعف الأرباح.",
                            );
                          }
                        } finally {
                          setAdBusy(false);
                        }
                      }}
                    >
                      {adBusy
                        ? "جارٍ تحميل الإعلان…"
                        : "ضاعف الربح • إعلان مكافأة"}
                    </button>
                    {adMsg && <p className="note">{adMsg}</p>}
                  </>
                )}
                <button className="wide" onClick={() => go(4)}>
                  <Gift />
                  المكافآت
                </button>
                <button
                  className="wide gold"
                  onClick={() => {
                    next(g);
                    refresh();
                    go(1);
                  }}
                >
                  ابدأ اليوم التالي
                </button>
              </div>
            ) : page === 0 ? (
              <>
                <div className={"scene tier" + g.shop}>
                  <Souq3D level={g.shop} stars={rank(g,3)} stock={g.shelf.map(i=>g.stock[i])}>
                  {street}
                  <div className="awning" />
                  <div className="sign">
                    {shops[g.shop]} {"★".repeat(rank(g, 3))}
                    <small>
                      {g.expanding
                        ? "التوسعة جارية"
                        : g.shop >= 3
                          ? g.shop - 1 + " أقسام • " + slots(g) + " رفوف"
                          : "المستوى " + g.shop}
                    </small>
                  </div>
                  <Character />
                  </Souq3D>
                </div>
                <div className="counter">
                  {guide}
                  {rescueBtn}
                  <Rack g={g}>
                    {Array.from(
                      { length: slots(g) },
                      (_, k) => g.shelf[k] ?? -1,
                    ).map((j, k) => (
                      <button key={k} className="item" onClick={() => go(2)}>
                        {j < 0 ? (
                          <>
                            <Boxes />
                            رف فارغ
                          </>
                        ) : (
                          <>
                            <Goods i={j} />
                            {names[j]} × {g.stock[j]}
                          </>
                        )}
                      </button>
                    ))}
                  </Rack>
                  <button
                    className="wide"
                    disabled={!g.shelf.some((j) => g.stock[j])}
                    onClick={() => {
                      openShop(g);
                      sound(0);
                      refresh();
                    }}
                  >
                    افتح الدكان
                  </button>
                </div>
              </>
            ) : (
              <div className="scroll" key={page}>
                {page === 5 ? (
                  <Projects
                    g={g}
                    change={() => {
                      sound(2);
                      refresh();
                    }}
                  />
                ) : page === 4 ? (
                  tasks
                ) : page === 3 ? (
                  <>
                    <ShopPanel
                      g={g}
                      change={() => {
                        sound(3);
                        refresh();
                      }}
                    />
                  </>
                ) : (
                  <>
                    <h2>{page === 1 ? "سوق الجملة" : "المخزن وأسعار البيع"}</h2>
                    {guide}
                    {rescueBtn}
                    {page === 1 && (
                      <small>
                        السعر يشمل النقل {shipping(g)}٪ وخصم العلاقات إن وجد
                      </small>
                    )}
                    <div className="toolbar">
                      {page === 1 ? (
                        <>
                          الكمية{" "}
                          {[1, 5, batch(g)].map((n) => (
                            <button
                              key={n}
                              className={qty === n ? "" : "gold"}
                              onClick={() => Q(n)}
                            >
                              {n}
                            </button>
                          ))}
                        </>
                      ) : (
                        "الرفوف • " + g.shelf.length + " من " + slots(g)
                      )}
                      <button onClick={() => go(page === 1 ? 2 : 0)}>
                        {page === 1 ? "المخزن" : "الدكان"} ←
                      </button>
                    </div>
                    {list}
                    <div className="note">
                      {lvl(g) < 5
                        ? "تُفتح لاحقاً • " +
                          names.slice(count(g), 18).join(" • ")
                        : "كل البضائع متاحة"}
                    </div>
                  </>
                )}
              </div>
            )}
            {!live &&
              (report ? (
                <nav>
                  <button onClick={() => go(0)}>التقرير</button>
                  <button onClick={() => go(4)}>المهام</button>
                </nav>
              ) : (
                nav
              ))}
          </>
        )}
        {toast && !summary && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
        {summary && (
          <div className="summary" role="dialog" aria-modal="true">
            <section>
              <Factory size={40} />
              <h3>أثناء غيابك أنتجت مشاريعك</h3>
              <p>{summary}</p>
              <small>يشمل الإنتاج المستخدم في التصنيع • حتى ٨ ساعات</small>
              <button
                autoFocus
                className="wide"
                onClick={() => showSummary("")}
              >
                تمام
              </button>
            </section>
          </div>
        )}
      </main>
    );
  }
  createRoot(document.getElementById("root")!).render(<App />);
}
