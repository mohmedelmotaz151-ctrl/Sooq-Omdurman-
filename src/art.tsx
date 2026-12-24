import { names } from "./game";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const colors = [
  "#fff9d9",
  "#538046",
  "#663221",
  "#f9bd34",
  "#983d24",
  "#d98740",
  "#ffdd96",
  "#eb5225",
  "#63c4c2",
  "#ffc025",
  "#ee8b15",
  "#ae2444",
  "#703224",
  "#71428e",
  "#714831",
  "#de5793",
  "#8ab835",
  "#fb9e95",
];
export function Goods({ i }: { i: number }) {
  if (i >= 18) return <Craft i={i} />;
  const c = colors[i];
  return (
    <svg viewBox="0 0 76 72" aria-label={names[i]} role="img">
      <ellipse cx="38" cy="65" rx="31" ry="5" fill="#79311d" opacity=".22" />
      <g stroke="#652e1d" strokeWidth="2.3" strokeLinejoin="round">
        {[9, 10, 15].includes(i) ? (
          <>
            <path
              fill={c}
              d="M28 15h20v9q12 4 10 17v17q0 8-9 8H27q-9 0-9-8V41q-2-13 10-17Z"
            />
            <rect x="25" y="6" width="26" height="11" rx="3" fill="#bd4425" />
            <path fill="#fff5ce" d="M18 35h40v21H18z" />
            <path fill={c} d="M38 38q-12 14 0 14t0-14" />
          </>
        ) : [8, 13].includes(i) ? (
          range(3).map((k) => (
            <rect
              key={k}
              x={9 + k * 3}
              y={48 - k * 17}
              width="52"
              height="17"
              rx="7"
              fill={k === 1 ? "#ffe2a1" : c}
            />
          ))
        ) : i === 14 ? (
          <path
            fill={c}
            d="M8 15h24v15Q66 34 60 47H7Zm8 22h23v12q34 0 30 15H15Z"
          />
        ) : (
          <>
            <path
              fill="#de9246"
              d="M10 29Q0 62 15 65Q38 70 61 65Q76 62 66 29Z"
            />
            <path fill="#faca77" stroke="none" d="M18 32q-10 33 4 32h24l8-30" />
            <path fill={c} d="M9 28Q14 17 23 17Q37-3 52 16Q61 15 67 28Z" />
            {range(16).map((k) => (
              <ellipse
                key={k}
                cx={38 + Math.sin(k * 4) * (k < 5 ? 9 : 20)}
                cy={11 + k}
                rx="2.6"
                ry="1.7"
                fill={k % 2 ? "#fff" : "#401813"}
                opacity=".32"
                stroke="none"
              />
            ))}
            <rect x="6" y="26" width="64" height="10" rx="5" fill="#ffdc92" />
            <circle cx="38" cy="50" r="11" fill={c} />
            <path
              stroke="#fff9d9"
              fill="none"
              d="M34 55l8-10m-6 7-3-6m5 4 6-1"
            />
          </>
        )}
      </g>
    </svg>
  );
}
function Person({
  n = 0,
  mood = "",
  profile = -1,
}: {
  n?: number;
  mood?: string;
  profile?: number;
}) {
  const newcomer = profile >= 8;
  if (newcomer) n = [1, 6, 5, 0, 3, 4][(profile - 8) % 6];

  const child = n === 2 || n === 7,
    senior = n === 3 || n === 4,
    youth = n === 6 || n >= 8,
    lady = n % 2 === 1 && n < 8,
    cloth = newcomer
      ? "hsl(" + ((profile * 137) % 360) + " 58% 58%)"
      : [
          "#fff5db",
          "#22a399",
          "#ffeac0",
          "#db5262",
          "#e6f7ef",
          "#7850a1",
          "#418aba",
          "#f5a13b",
          "#a58b55",
          "#46705e",
          "#355687",
        ][n],
    skin = ["#984625", "#78361f", "#b55d32"][
      newcomer ? Math.floor(profile / 2) % 3 : n % 3
    ];
  return (
    <svg
      viewBox="0 0 180 202"
      className="person"
      role="img"
      aria-label={
        [
          "رجل بعمامة",
          "شابة بثوب أخضر",
          "ولد بشعر مجعد",
          "حبوبة بنظارة",
          "جد بلحية بيضاء",
          "سيدة بثوب بنفسجي",
          "شاب بطاقية",
          "بنت بضفيرتين",
          "المحلية",
          "الضرائب",
          "شرطي",
        ][n]
      }
    >
      <g
        transform={
          child
            ? "translate(22 47) scale(.76)"
            : senior
              ? "translate(-5 14) scale(1.055 .94)"
              : youth
                ? "translate(10 0) scale(.89 1)"
                : undefined
        }
      >
        <g
          stroke="#441f1b"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            fill={cloth}
            d="M9 205Q10 140 58 134L90 120L122 134Q170 140 171 205"
          />
          <path
            fill="#ae836a"
            opacity=".4"
            stroke="none"
            d="M20 199l23-36-4 39h105l-8-41 27 41"
          />
          <path fill={skin} d="M70 114v23l20 19 20-19v-23" />
          <path
            fill={cloth}
            d="M63 128l27 25 27-25 6 14-26 19v42H83v-42l-26-19Z"
          />
          {lady && !child && (
            <path
              fill={cloth}
              d="M22 161Q13-6 91 7Q165 6 154 151L53 201L25 174L116 132Z"
            />
          )}
          <path
            fill={skin}
            d="M40 71Q17 65 28 94L42 101Q48 137 90 139Q132 137 138 101L152 94Q163 65 140 71L135 38H45Z"
          />
          <path
            fill="#ffb359"
            opacity=".22"
            stroke="none"
            d="M54 58h71q2 63-42 58-34-3-29-58"
          />
          {!lady && !child && !youth && (
            <>
              <path fill={cloth} d="M127 46l16 77 20 11-14-94Z" />
              <path
                fill={cloth}
                d="M36 69Q14 53 26 36Q28 14 52 13Q90-9 130 13Q156 14 156 40Q166 60 141 70L86 55Z"
              />
              <path
                stroke="#ba9473"
                fill="none"
                d="M31 40Q89 43 136 20M40 61Q97 49 147 27M97 50l49 11M44 23l46 8"
              />
            </>
          )}
          {child && (
            <g fill="#321e21">
              {n === 7 &&
                [28, 152].map((x) => (
                  <g key={x}>
                    {[80, 95, 110, 125, 140].map((y) => (
                      <circle key={y} cx={x} cy={y} r="10" />
                    ))}
                    <rect
                      x={x - 11}
                      y="118"
                      width="22"
                      height="10"
                      rx="4"
                      fill="#ff6975"
                    />
                  </g>
                ))}
              <path d="M37 74Q16 13 89 12Q157 9 145 74L127 51Q86 66 58 49Z" />
              {[36, 54, 72, 90, 108, 126, 144].map((x) => (
                <circle
                  stroke="none"
                  key={x}
                  cx={x}
                  cy={24 + Math.abs(90 - x) * 0.42}
                  r="17"
                />
              ))}
              {n === 7 && (
                <path
                  d="M35 45Q90 -3 145 45"
                  fill="none"
                  stroke="#ff6975"
                  strokeWidth="8"
                />
              )}
            </g>
          )}
          {n >= 8 && (
            <g>
              <path fill={cloth} d="M32 37L23 24Q90 -6 157 24L148 37V49H32Z" />
              <path fill="#253348" d="M32 42H148Q90 75 32 42" />
              <path fill="#ffd578" d="M81 21h18v13l-9 6-9-6Z" />
              <path
                fill="#ffce61"
                d="M26 150l28-11 4 9-27 12zm128 0-28-11-4 9 27 12z"
              />
              <rect
                x="111"
                y="163"
                width="24"
                height="15"
                rx="3"
                fill="#fff2bc"
              />
              {n === 9 && (
                <g fill="#ffffff22">
                  <circle cx="62" cy="84" r="16" />
                  <circle cx="118" cy="84" r="16" />
                  <path d="M78 84h24" />
                </g>
              )}
              {n === 10 && (
                <path
                  fill="#301d19"
                  d="M90 102q-12-6-26 8l26-4 26 4q-14-14-26-8Z"
                />
              )}
            </g>
          )}
          {n === 6 && (
            <>
              <path fill="#382122" d="M36 73V36H144V73L123 54H56Z" />
              <path fill="#fff3cd" d="M34 49V25Q90 2 146 25V49Z" />
              <path
                fill="none"
                stroke="#237a86"
                d="M36 33l11 9 11-9 11 9 11-9 11 9 11-9 11 9 11-9 11 9 10-9"
              />
            </>
          )}
          {n === 4 && (
            <path
              fill="#f1eee3"
              d="M41 90Q59 134 90 124Q121 132 139 90Q133 148 90 157Q45 148 41 90Z"
            />
          )}
          {newcomer && (
            <g stroke="#663928" strokeWidth="2">
              <path
                fill="#f7c151"
                d="M35 155l13-7 11 6-13 9zm86 0 11-7 13 7-11 8z"
              />
              {lady ? (
                <>
                  <path
                    fill="none"
                    stroke="#fff2ac"
                    strokeWidth="6"
                    strokeDasharray={profile % 4 ? "4 7" : "10 6"}
                    d="M27 76Q34 12 92 17Q145 20 151 80"
                  />
                  <circle cx="90" cy="27" r="8" fill="#fabe43" />
                </>
              ) : (
                <path
                  stroke="#69351f"
                  strokeWidth="2"
                  fill="#ffc854"
                  d="M35 168L58 139L75 154L54 202H28Z"
                />
              )}
            </g>
          )}
          {[62, 118].map((x) => (
            <g key={x}>
              <ellipse
                fill="#261614"
                cx={x}
                cy="84"
                rx={child ? 7 : 5}
                ry={child ? 9 : 8}
              />
              <circle fill="white" stroke="none" cx={x + 1} cy="81" r="2.6" />
              <path
                fill="none"
                strokeWidth="5"
                transform={
                  "rotate(" +
                  (mood === "bad"
                    ? x === 62
                      ? 30
                      : -30
                    : mood === "deal"
                      ? 20
                      : 0) +
                  " " +
                  x +
                  " 70)"
                }
                d={"M" + (x - 10) + " 72q10-7 20-1"}
              />
              {!!lady && (
                <circle
                  cx={x === 62 ? 38 : 142}
                  cy="106"
                  r="6"
                  fill="#ffd050"
                />
              )}
            </g>
          ))}
          <path fill="none" d="M86 86q-10 13 5 10" />
          {mood === "rush" && (
            <path
              fill="#67daff"
              strokeWidth="1.5"
              d="M135 62q-15 22 0 22t0-22"
            />
          )}
          <path
            fill="#fff6da"
            d={
              mood === "rush"
                ? "M83 114a7 6 0 1 0 14 0a7 6 0 1 0-14 0"
                : mood === "bad"
                  ? "M74 118q15-15 32 0Z"
                  : mood === "deal"
                    ? "M75 115l28-5Z"
                    : "M70 108q20 6 40 0-20 31-40 0Z"
            }
          />
          {!lady && !child && !youth && (
            <path
              fill={senior ? "#eee5d6" : "#391c18"}
              d="M90 102q-12-6-26 8l26-4 26 4q-14-14-26-8Z"
            />
          )}
          {lady && !child && (
            <path fill={cloth} d="M34 120Q71 154 144 129L52 183Z" />
          )}
          {newcomer && profile % 4 === 0 && !senior && (
            <g fill="#eaffff33" stroke="#41221d" strokeWidth="3">
              <rect x="43" y="73" width="36" height="24" rx="9" />
              <rect x="101" y="73" width="36" height="24" rx="9" />
              <path d="M79 81h22" />
            </g>
          )}
          {senior && (
            <g strokeWidth="2" fill="none">
              <path d="M50 100l14 3m66-3-14 3M73 63q17 5 34 0M78 58q12 4 24 0" />
              {n === 3 && (
                <g stroke="#4d2832" strokeWidth="4">
                  <circle cx="62" cy="84" r="17" fill="#ffffff22" />
                  <circle cx="118" cy="84" r="17" fill="#ffffff22" />
                  <path d="M79 83h22M45 81l-12-4m102 4 12-4" />
                </g>
              )}
            </g>
          )}
          {lady && !child && (
            <path
              d="M43 167Q103 144 141 139"
              stroke="#ffdb7d"
              strokeDasharray={n === 5 ? "3 10" : "9 6"}
              strokeWidth="6"
              fill="none"
            />
          )}
        </g>
      </g>
    </svg>
  );
}
function Street({ level = 1 }) {
  return (
    <svg
      className="street"
      viewBox="0 0 420 420"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor={level >= 3 ? "#ed9276" : "#56cace"} />
          <stop offset=".65" stopColor="#fff1ae" />
          <stop offset="1" stopColor="#ffbe5a" />
        </linearGradient>
      </defs>
      <rect width="420" height="420" fill="url(#sky)" />
      <circle cx="297" cy="186" r="59" fill="#fffac1" />
      <g className="clouds" fill="#fff9d9" opacity=".83">
        {[0, 1, 2].map((k) => (
          <path
            key={k}
            transform={
              "translate(" + [-20, 310, 135][k] + " " + [80, 114, 175][k] + ")"
            }
            d="M0 0q9-15 28-13 12-40 50-12 18-1 22 14 27-1 31 11Z"
          />
        ))}
      </g>
      <path
        fill="none"
        stroke="#755337"
        strokeWidth="2.5"
        d="M75 122q10-2 15 6 2-9 12-11m6 20q7-2 11 4 2-7 9-8M303 60q8-3 14 5 3-9 10-9"
      />
      <path
        fill="#d78d50"
        d="M246 280v-60h9v-55h-4v-9h5q0-17 8-20 10 8 9 20h5v9h-5v55h10v60M120 250q0-69 39-70 39 7 37 70"
      />
      {range(9).map((k) => (
        <g
          key={k}
          transform={
            "translate(" + k * 50 + " " + (198 + ((k * 17) % 42)) + ")"
          }
        >
          <rect
            width="55"
            height="100"
            fill={["#e99751", "#ffc977", "#cd6938"][k % 3]}
          />
          <path fill="#91452d" d="M0 0h55v6H0zm8 20h11v17H8zm22 0h11v17H30z" />
        </g>
      ))}
      <path fill="#f9b555" d="M0 270H420V420H0Z" />
      <path fill="#ffda82" d="M175 270h60l133 150H32Z" />
      {[0, 1].map((k) => (
        <g key={k} transform={k ? "translate(420 20) scale(-1 1)" : ""}>
          <path
            stroke="#76371e"
            strokeWidth="14"
            fill="none"
            d="M43 253Q90 168 53 116"
          />
          {range(8).map((j) => (
            <path
              key={j}
              transform={"translate(53 120) rotate(" + (j * 34 - 204) + ")"}
              fill={j % 2 ? "#257159" : "#489149"}
              stroke="#235039"
              strokeWidth="2"
              d="M0 0Q55-48 90 8L65-2l3 8-24-9 3 8Z"
            />
          ))}
          <path fill={k ? "#df7b39" : "#ffc064"} d="M0 167l124 48v118L0 394Z" />
          <path fill="#71321f" d="M0 222l117 23v70L0 355Z" />
          {range(6).map((j) => (
            <path
              key={j}
              fill={
                j % 2
                  ? "#ffe5a5"
                  : level >= 2
                    ? "#823268"
                    : k
                      ? "#009382"
                      : "#dc4322"
              }
              transform={"translate(" + j * 22 + " " + j * 7 + ")"}
              d="M0 181l23 7 14 38q-7 18-24 5Z"
            />
          ))}
          {range(5).map((j) => (
            <g
              key={j}
              transform={"translate(" + j * 24 + " " + (309 - j * 3) + ")"}
            >
              <circle r="15" fill={colors[j + 1]} />
              <path fill="#b55a24" d="M-14 0h28v34h-28Z" />
            </g>
          ))}
          <path stroke="#77351c" strokeWidth="6" d="M126 260v75" />
        </g>
      ))}
    </svg>
  );
}
export async function fetchCharacters() {
  return { Character: Person, Buildings: Street };
}

function Craft({ i }: { i: number }) {
  const tone = [
    "#d8a459",
    "#ebc388",
    "#b26532",
    "#f8d062",
    "#703323",
    "#b24b28",
    "#79402d",
    "#389672",
    "#b72f54",
    "#b75421",
    "#e47624",
    "#ffb53e",
    "#f5efe0",
    "#935088",
    "#d9451a",
  ][i - 18];
  const jar = [18, 20, 22, 28].includes(i);
  return (
    <svg viewBox="0 0 76 72" aria-label={names[i]} role="img">
      <ellipse cx="38" cy="65" rx="30" ry="5" fill="#77351e33" />
      <g stroke="#57291b" strokeLinejoin="round" strokeWidth="2.4">
        {i === 30 ? (
          <>
            <path
              fill={tone}
              d="M27 8L13 16 3 39 15 45 22 31 17 65H59L54 31 61 45 73 39 63 16 49 8Q38 21 27 8Z"
            />
            <path fill="#e1ac4f" d="M27 8L38 23 49 8 43 6 38 13 33 6Z" />
            <path d="M38 21V36m5-7h8" />
          </>
        ) : i === 31 ? (
          <>
            <path
              d="M32 27Q17 18 31 8M45 23Q55 15 44 5"
              stroke="#aa8189"
              fill="none"
            />
            <path fill={tone} d="M11 26H65L54 46H22ZM27 46L19 64H57L49 46Z" />
            <path fill="#ffc44d" d="M13 30H63L60 36H16ZM22 44H54V50H22Z" />
          </>
        ) : [19, 23, 29].includes(i) ? (
          <>
            <path fill="#ffcb68" d="M5 26L20 12H57L71 26 63 62H13Z" />
            <path fill="#fff4d3" d="M5 26H71L63 52H13Z" />
            {[22, 38, 54].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="39" rx="7" ry="10" fill={tone} />
                <path stroke="#ffde80" d={"M" + x + " 34v9"} />
              </g>
            ))}
          </>
        ) : (
          <>
            <path
              fill={tone}
              d={
                jar
                  ? "M19 15Q12 22 13 31V57Q13 66 24 66H52Q63 66 63 57V31Q64 22 57 15Z"
                  : [26, 27].includes(i)
                    ? "M21 10H55L59 22V65H17V22Z"
                    : "M15 9H61L57 26 66 64H10L19 26Z"
              }
            />
            <rect
              fill={i % 2 ? "#f8b748" : "#569374"}
              x="15"
              y="6"
              width="46"
              height="11"
              rx="3"
            />
            <circle cx="38" cy="40" r="16" fill="#fff4ce" />
            {i === 24 ? (
              <ellipse fill={tone} cx="38" cy="40" rx="7" ry="10" />
            ) : (
              <path
                fill={tone}
                d={
                  i % 3 === 0
                    ? "M38 29Q20 50 38 50Q56 50 38 29Z"
                    : i % 3 === 1
                      ? "M38 30L42 36 49 40 42 44 38 51 34 44 27 40 34 36Z"
                      : "M28 48Q25 31 48 31Q50 52 28 48Z"
                }
              />
            )}
          </>
        )}
      </g>
    </svg>
  );
}
