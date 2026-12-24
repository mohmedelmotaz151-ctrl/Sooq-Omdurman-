import { rewarded, rewardedAvailable } from "./ads";
import { owned as count, buildTime, accelerate } from "./projects";
import { useState, useEffect } from "react";
import {
  Factory,
  Sprout,
  Pause,
  Play,
  LockKeyhole,
  ArrowUpCircle,
  Timer,
  PackageCheck,
} from "lucide-react";
import { type Game, cap, lvl, names } from "./game";
import {
  duration,
  minute,
  plans,
  price,
  reason,
  invest,
  goals,
  redeem,
} from "./projects";
import { Goods } from "./art";
import "./projects.css";
const format = (n: number) => n.toLocaleString("en-US");
const clock = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
};
function Landscape({ plant, hue }: { plant: boolean; hue: number }) {
  return (
    <svg viewBox="0 0 96 88" className="siteIcon" aria-hidden="true">
      <rect
        width="96"
        height="88"
        rx="19"
        fill={plant ? "#ffdeb2" : "#a6e2de"}
      />
      <circle cx="70" cy="20" r="13" fill="#fff4b1" />
      <path
        d="M0 57Q26 35 55 54T96 43V69Q96 88 77 88H18Q0 88 0 70Z"
        fill={plant ? "#eaaa5b" : "#78ae51"}
      />
      <g stroke="#5a301b" strokeWidth="2.6" strokeLinejoin="round">
        {plant ? (
          <>
            <path fill="#bb5235" d="M14 57l4-43h12l4 43Z" />
            <path fill="#ffe4ab" d="M17 22H31v7H17z" />
            <path fill="#ffbb52" d="M9 69V42l24-12v12l24-12v12l25-12v39Z" />
            {[15, 32, 49].map((x) => (
              <rect
                key={x}
                x={x}
                y="48"
                width="11"
                height="9"
                rx="1"
                fill="#83c7ca"
              />
            ))}
            <path fill="#975630" d="M21 69V60H39v9M9 69H84" />
          </>
        ) : (
          <>
            <path fill="#f9c476" d="M19 66V39l25-20 26 20v27Z" />
            <path fill="#c44921" d="M9 40l35-28 34 28-6 5-28-21-29 21Z" />
            <path fill="#884733" d="M30 66V45h27v21Z" />
            <path stroke="#ffdda1" d="M31 46l25 19m-25 0 25-19" />
            <circle fill="#ffe9b0" cx="44" cy="35" r="5" />
            <path
              d="M13 65L6 33M13 65l4-37M13 65l12-25"
              stroke="#386033"
              strokeWidth="4"
            />
            <path
              d="M7 76Q29 66 53 72M22 85Q45 72 66 79"
              fill="none"
              stroke="#ffe282"
              strokeWidth="4"
            />
          </>
        )}
        <circle cx="74" cy="64" r="18" fill={"hsl(" + hue + " 65% 88%)"} />
      </g>
    </svg>
  );
}
type Props = { g: Game; change: () => void };
export function ProjectGoals({ g, change }: Props) {
  return (
    <>
      <h3>إنجازات المشاريع</h3>
      {goals(g).map((t, k) => (
        <article key={k}>
          <PackageCheck />
          <section>
            {t.title}
            <small>
              {Math.min(t.value, t.target)} من {t.target}
            </small>
          </section>
          <button
            disabled={g.production.prizes[k] || t.value < t.target}
            onClick={() => {
              if (redeem(g, k)) change();
            }}
          >
            {g.production.prizes[k] ? "استلمت" : "+" + t.bonus + " ج"}
          </button>
        </article>
      ))}
    </>
  );
}
export function Projects({ g, change }: Props) {
  const [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  const [plant, set] = useState(false);
  const [now, time] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => time(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const owned = g.production.sites.reduce((a, s) => a + count(s), 0);
  return (
    <div className="projects">
      <div className="projectTitle">
        <h2>المشاريع</h2>
        <span>
          المستوى {lvl(g)} • المملوك {owned}
        </span>
      </div>
      <div className="switcher">
        {[false, true].map((x) => (
          <button
            key={Number(x)}
            aria-pressed={x === plant}
            onClick={(e) => {
              set(x);
              e.currentTarget.closest(".scroll")!.scrollTop = 0;
            }}
          >
            {x ? <Factory /> : <Sprout />}مشاريع {x ? "صناعية" : "أولية"}
          </button>
        ))}
      </div>
      {plans
        .map((p, k) => ({ p, k }))
        .filter(({ p }) => !!p.inputs.length === plant)
        .sort(
          (a, b) =>
            Number(a.p.level > lvl(g)) - Number(b.p.level > lvl(g)) ||
            Number(!!g.production.sites[b.k].units.length) -
              Number(!!g.production.sites[a.k].units.length),
        )
        .map(({ p, k }) => {
          const s = g.production.sites[k],
            job = s.job,
            total = count(s),
            n = s.units.length,
            period = duration(p, s),
            locked = lvl(g) < p.level,
            stop = n ? reason(g, k) : "";
          const progress = Math.max(0, ...s.units),
            elapsed = Math.min(
              period,
              progress +
                (stop || !n ? 0 : Math.max(0, now - g.production.clock)),
            );
          const expected =
            s.units.filter((t) => progress - t < 1000).length * p.qty;
          const cost = price(g, k),
            up = price(g, k, true);
          return (
            <section
              className={"site" + (locked ? " locked" : "")}
              key={k}
              data-plan={k}
            >
              <div className="siteHead">
                <div className="siteArt">
                  <Landscape plant={plant} hue={k * 47} />
                  <Goods i={p.out} />
                </div>
                <div>
                  <h3>{p.name}</h3>
                  <small>
                    المملوك {total}　•　المستوى {s.rank}
                  </small>
                  <b>
                    {names[p.out]} × {p.qty * (n || 1)}{" "}
                    {p.out === 0 ? "كجم " : ""}كل {period / minute} د
                  </b>
                </div>
                {n > 0 && (
                  <button
                    className="pause"
                    aria-label={s.paused ? "استئناف" : "إيقاف مؤقت"}
                    onClick={() => {
                      s.paused = !s.paused;
                      change();
                    }}
                  >
                    {s.paused ? <Play /> : <Pause />}
                  </button>
                )}
              </div>
              {plant && (
                <div className="recipe">
                  {p.inputs
                    .map(
                      ([i, q], j) =>
                        names[i] +
                        (p.alternative != null && j === p.inputs.length - 1
                          ? " أو " + names[p.alternative]
                          : "") +
                        " × " +
                        q,
                    )
                    .join(" + ")}{" "}
                  ←{" "}
                  <b>
                    {names[p.out]} × {p.qty}
                  </b>
                </div>
              )}
              {(!job || (n > 0 && !job.upgrade)) && (
                <>
                  <div className="meter">
                    <span className={stop ? "red" : n ? "green" : ""}>
                      {locked ? "مقفل" : stop || (!n ? "لم يُبنَ بعد" : "يعمل")}
                    </span>
                    {n > 0 ? (
                      <span>
                        <Timer size={15} />
                        <b dir="ltr">{clock(period - elapsed)}</b> • التالي ×{" "}
                        {expected}
                      </span>
                    ) : (
                      <span>
                        المخزون {g.stock[p.out]} من {cap(g)}
                      </span>
                    )}
                  </div>
                  <progress aria-label={p.name} value={elapsed} max={period} />
                </>
              )}
              {job && (
                <div className="building">
                  <div className="meter">
                    <strong>
                      {job.upgrade ? "ترقية" : "مصنع"} قيد الإنشاء
                    </strong>
                    <b dir="ltr">{clock(job.end - Math.max(job.start, now))}</b>
                  </div>
                  <progress
                    aria-label="تقدم الإنشاء"
                    max={job.end - job.start}
                    value={Math.max(0, now - job.start)}
                  />
                  {job.boosted ? (
                    <small>تم تسريع الإنشاء</small>
                  ) : (
                    rewardedAvailable && (
                      <button
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          setMsg("");
                          try {
                            const res = await rewarded();
                            if (accelerate(g, k, job, res.earned)) change();
                            else if (!res.earned)
                              setMsg(
                                k + "|" + (res.message || "لم يكتمل الإعلان"),
                              );
                          } catch {
                            setMsg(k + "|تعذر عرض الإعلان");
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        إعلان اختياري • اختصر نصف الوقت المتبقي
                      </button>
                    )
                  )}
                  {msg.startsWith(k + "|") && (
                    <small role="status">{msg.split("|")[1]}</small>
                  )}
                </div>
              )}
              <div className="estimate">
                {total < 40 && (
                  <div>
                    {job && !job.upgrade ? "بعد الاكتمال" : "الشراء"}{" "}
                    {format(cost)} ج{" "}
                    {total < 39 && (
                      <> • التالي {format(price(g, k, false, 1))} ج</>
                    )}
                  </div>
                )}
                {plant && (
                  <div>
                    {total < 40 && (
                      <>
                        {job && !job.upgrade ? "بناء وحدة أخرى" : "مدة البناء"}{" "}
                        <b dir="ltr">{clock(buildTime(g, k))}</b> د
                      </>
                    )}{" "}
                    {n > 0 && s.rank < 3 && (
                      <>
                        {" "}
                        • الترقية{" "}
                        <b dir="ltr">{clock(buildTime(g, k, true))}</b> د
                      </>
                    )}
                  </div>
                )}
                {total < 40 && cost > g.cash && (
                  <strong className="red">
                    ينقصك {format(cost - g.cash)} ج
                  </strong>
                )}
              </div>
              {locked ? (
                <div className="unlock">
                  <LockKeyhole size={17} />
                  يفتح في المستوى {p.level} • {format(cost)} ج
                </div>
              ) : (
                <div className="siteActions">
                  <button
                    disabled={!!job || cost > g.cash || total >= 40}
                    onClick={() => {
                      if (invest(g, k, false, Date.now())) change();
                    }}
                  >
                    {total >= 40
                      ? "اكتمل العدد"
                      : (plant ? "بناء" : "شراء") + " • " + format(cost) + " ج"}
                  </button>
                  <button
                    className="gold"
                    disabled={!!job || !n || s.rank === 3 || up > g.cash}
                    title="تقليل الدورة دقيقة واحدة"
                    onClick={() => {
                      if (invest(g, k, true)) change();
                    }}
                  >
                    <ArrowUpCircle size={17} />
                    {s.rank >= 3
                      ? "أعلى مستوى"
                      : !n
                        ? "ترقية"
                        : "ترقية " + format(up) + " ج"}
                  </button>
                </div>
              )}
            </section>
          );
        })}
    </div>
  );
}
