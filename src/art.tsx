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
function Person({ n = 0, mood = "" }: { n?: number; mood?: string }) {
  const lady = n % 2,
    cloth = ["#fff5db", "#22a399", "#ffeac0", "#db5262", "#e6f7ef", "#7850a1"][
      n % 6
    ],
    skin = ["#984625", "#78361f", "#b55d32"][n % 3];
  return (
    <svg viewBox="0 0 180 202" className="person">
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
        {lady && (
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
        {!lady && (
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
        {[62, 118].map((x) => (
          <g key={x}>
            <ellipse fill="#261614" cx={x} cy="84" rx="5" ry="8" />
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
              <circle cx={x === 62 ? 38 : 142} cy="106" r="6" fill="#ffd050" />
            )}
          </g>
        ))}
        <path fill="none" d="M86 86q-10 13 5 10" />
        {mood === "rush" && (
          <path fill="#67daff" strokeWidth="1.5" d="M135 62q-15 22 0 22t0-22" />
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
        {!lady && (
          <path fill="#391c18" d="M90 102q-12-6-26 8l26-4 26 4q-14-14-26-8Z" />
        )}
        {lady && <path fill={cloth} d="M34 120Q71 154 144 129L52 183Z" />}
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
