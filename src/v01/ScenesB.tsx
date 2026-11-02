// Footnote America · Video 01 · scenes 9–19 (the war → Yorktown → the treaty → the Articles → Shays)
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, COND, Card, Chapter, Footnote, Illustration, Kicker, Pic, Quote, Ring, S, SANS, SERIF, SERIF_I, Star, Tag, W, Words, clamp01, easeIO, inOut, lerp, ramp } from "./kit";
import { SceneP, Shot } from "./ScenesA";

const K = (T: number, a: number, b: number) => clamp01((T - a) / (b - a));
const Vign: React.FC<{ o?: number }> = ({ o = 0.7 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(10,16,28,0) 45%, rgba(10,16,28,${o}) 100%)` }} />;
/** Trumbull's painting if it downloaded, otherwise the Currier lithograph of the same scene */
export const SURR = "surrender" as const;

// ---------- 09 · THE DECLARATION ----------
export const S09: React.FC<SceneP> = ({ T, b }) => {
  const tF = W(9, "Fourteen"), tIt = W(9, "It");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Chapter T={T} at={S(9)} n="II" title="A claim, not a country" />
      <Shot T={T} a={S(9) - 0.4} b={tF}>
        <Pic id="lexington1784" grade="print" from={[0.6, 0.45, 1.25]} k={0} T={T} end={tF} fly={S(9) - 0.4} segs={[[S(9) - 0.4, [0.55, 0.5, 1.05], [0.5, 0.5, 1.15]], [W(9, "shooting"), [0.28, 0.55, 2.0], [0.33, 0.55, 2.3]]]} />
        <Vign />
        <Tag T={T} at={W(9, "Lexington")} until={tF + 0.3}>
          Journée de Lexington · François Godefroy, 1784 · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tF - 0.2} b={b + 0.6}>
        <Pic id="trumbull-decl" grade="paint" from={[0.45, 0.55, 1.0]} k={0} T={T} end={b} segs={[[tF - 0.2, [0.45, 0.55, 1.0], [0.5, 0.52, 1.1]], [W(9, "brilliant"), [0.55, 0.5, 1.9], [0.52, 0.48, 2.1]], [W(9, "needs"), [0.2, 0.58, 1.7], [0.26, 0.58, 1.55]]]} />
        <AbsoluteFill style={{ background: "rgba(10,16,28,0.25)" }} />
        <AbsoluteFill style={{ background: "rgba(10,16,28,0.6)", opacity: ramp(T, W(9, "claim") - 0.4, 0.6) }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", opacity: ramp(T, W(9, "claim") - 0.2, 0.6) }}>
            <div style={{ fontFamily: SERIF, fontSize: 104, color: C.cream, textShadow: "0 6px 40px rgba(0,0,0,0.9)" }}>
              A claim, <span style={{ fontFamily: SERIF_I, opacity: ramp(T, W(9, "not"), 0.4) }}>not a country.</span>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: "0.3em", color: C.cream2, marginTop: 30, opacity: ramp(T, W(9, "needs"), 0.6), textTransform: "uppercase" }}>
              A country needs other countries to believe it
            </div>
          </div>
        </AbsoluteFill>
        <Tag T={T} at={tF + 0.3} until={tIt + 1.5}>
          Declaration of Independence · John Trumbull, 1819 · U.S. Capitol
        </Tag>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 10 · THE CONTRADICTION (New York) ----------
const MANHATTAN: [number, number][] = [
  [0.585, 0.18], [0.6, 0.213], [0.61, 0.257], [0.59, 0.29], [0.62, 0.32], [0.615, 0.353], [0.59, 0.383], [0.585, 0.407], [0.555, 0.422], [0.525, 0.427], [0.515, 0.425], [0.54, 0.38], [0.55, 0.33], [0.555, 0.28], [0.5625, 0.23], [0.57, 0.19],
];
export const S10: React.FC<SceneP> = ({ T, b }) => {
  const tHist = W(10, "Historians");
  const occ = ramp(T, W(10, "held") - 0.1, 1.2, easeIO);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(10) - 0.4} b={tHist}>
        <Pic id="ny1776" grade="map" from={[0.5, 0.33, 1.1]} k={0} T={T} end={tHist} segs={[[S(10) - 0.4, [0.5, 0.4, 1.0], [0.5, 0.38, 1.15]], [W(10, "fleet") - 0.2, [0.45, 0.6, 2.6], [0.47, 0.58, 2.9]], [W(10, "By"), [0.52, 0.32, 1.5], [0.5, 0.31, 1.75]]]}>
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <polygon points={MANHATTAN.map(([x, y]) => `${x * 1000},${y * 1000}`).join(" ")} fill={`rgba(200,40,30,${0.38 * occ})`} stroke={C.red} strokeWidth={3 * occ} vectorEffect="non-scaling-stroke" />
          </svg>
        </Pic>
        <Vign />
        <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,16,28,0.88) 0%, rgba(10,16,28,0) 42%)" }} />
        <div style={{ position: "absolute", right: 110, top: 300, textAlign: "right", opacity: ramp(T, W(10, "held"), 0.6) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            New York City · British control
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 92, color: C.cream, lineHeight: 1.15, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>
            Sept. 1776
            <br />
            <span style={{ color: C.red }}>→ </span>
            <span style={{ opacity: ramp(T, W(10, "November") - 0.2, 0.5) }}>Nov. 1783</span>
          </div>
        </div>
        <Tag T={T} at={S(10) + 0.5} until={W(10, "held")}>
          A plan of New York Island · William Faden, 1776 · Library of Congress
        </Tag>
        <Footnote T={T} at={W(10, "held") + 0.3} until={tHist} n="4">
          British occupation of New York City, Sept. 1776 – Nov. 25, 1783 (Evacuation Day)
        </Footnote>
        <Illustration o={occ} text="Red area: illustration" />
      </Shot>
      <Shot T={T} a={tHist - 0.2} b={b + 0.6}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 140, top: 200, width: 700 }}>
            <Kicker size={21}>Loyal to the King</Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 150, color: C.cream, lineHeight: 1.1, marginTop: 10 }}>15–20%</div>
            <div style={{ fontFamily: SERIF_I, fontSize: 36, color: C.cream2, marginTop: 14 }}>of white colonists</div>
            <Kicker size={20} style={{ marginTop: 60 }}>
              Historians’ estimate · Robert M. Calhoon
            </Kicker>
          </div>
          <div style={{ position: "absolute", left: 1000, top: 200, display: "grid", gridTemplateColumns: "repeat(10, 64px)", gap: 14 }}>
            {Array.from({ length: 100 }).map((_, i) => {
              const k = ramp(T, tHist + i * 0.012, 0.4);
              const loyal = i < 15, maybe = i >= 15 && i < 20;
              const on = ramp(T, W(10, "fifteen") + (i % 20) * 0.03, 0.4);
              return (
                <div
                  key={i}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 64,
                    opacity: k,
                    background: loyal ? `rgba(200,55,45,${0.15 + 0.85 * on})` : maybe ? `repeating-linear-gradient(45deg, rgba(200,55,45,${0.8 * on}) 0 6px, rgba(239,230,210,0.15) 6px 12px)` : "rgba(239,230,210,0.16)",
                  }}
                />
              );
            })}
          </div>
        </Card>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 11 · THE TURN (Chesapeake & Yorktown) ----------
export const S11: React.FC<SceneP> = ({ T, b }) => {
  const tIn = W(11, "In"), tFleet = W(11, "The"), tLand = W(11, "On"), tOct = W(11, "On", 1);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(11) - 0.4} b={tIn}>
        <Pic id="jamesyork" grade="map" from={[0.5, 0.5, 1.0]} to={[0.55, 0.62, 1.6]} k={K(T, S(11), tIn)} />
        <Vign />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0.88) 0%, rgba(10,16,28,0) 50%)" }} />
        <div style={{ position: "absolute", left: 110, top: 330, opacity: ramp(T, W(11, "peninsula") - 0.3, 0.6) }}>
          <Kicker size={21} color={C.cream}>
            Virginia · 1781
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 76, color: C.cream, marginTop: 12, lineHeight: 1.15 }}>
            One small
            <br />
            peninsula
          </div>
        </div>
        <Tag T={T} at={S(11) + 0.5} until={tIn + 0.3}>
          Chart of the James and York rivers, Chesapeake Bay · 1781 · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tIn - 0.2} b={tFleet}>
        <Pic id="yorkplan" grade="map" from={[0.5, 0.2, 1.4]} k={0} T={T} end={tFleet} segs={[[tIn - 0.2, [0.45, 0.3, 1.3], [0.45, 0.25, 1.6]], [W(11, "counting"), [0.55, 0.15, 3.0], [0.62, 0.15, 3.3]]]} />
        <Vign />
        <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,16,28,0.88) 0%, rgba(10,16,28,0) 50%)" }} />
        <div style={{ position: "absolute", right: 110, top: 150, textAlign: "right", opacity: ramp(T, W(11, "Cornwallis"), 0.6) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Yorktown, Virginia · fall 1781
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 64, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>Cornwallis digs in</div>
          <div style={{ fontFamily: SERIF_I, fontSize: 36, color: C.cream2, marginTop: 10, opacity: ramp(T, W(11, "counting"), 0.6), textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>and waits for the Royal Navy</div>
        </div>
        <Tag T={T} at={tIn + 0.3} until={tFleet}>
          Plan of the siege of York · Sebastian Bauman, 1782 · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tFleet - 0.2} b={tLand}>
        <Pic id="seafight" grade="map" from={[0.4, 0.35, 1.25]} to={[0.33, 0.3, 1.75]} k={K(T, tFleet, tLand)}>
          <Ring x={0.245} y={0.29} rx={0.06} ry={0.07} p={ramp(T, W(11, "French") - 0.2, 0.9, easeIO)} />
        </Pic>
        <Vign />
        <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,16,28,0.8) 0%, rgba(10,16,28,0) 45%)" }} />
        <div style={{ position: "absolute", right: 110, top: 150, textAlign: "right", opacity: ramp(T, W(11, "French") - 0.1, 0.5) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Battle of the Chesapeake · Sept. 5, 1781
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>The bay is French</div>
        </div>
        <Tag T={T} at={tFleet + 0.3} until={tLand}>
          “A Representation of the sea fight on the 5th of Sept. 1781” · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tLand - 0.2} b={tOct}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 160, top: 170 }}>
            <Kicker size={21}>The army besieging Yorktown</Kicker>
          </div>
          {[
            ["American", "Continentals and Virginia militia", 8500, C.cream2],
            ["French", "Rochambeau’s regulars", 7600, C.red],
          ].map(([n, sub, v, col], i) => {
            const k = ramp(T, W(11, "half") - 0.4 + i * 0.35, 1.0, easeIO);
            return (
              <div key={i} style={{ position: "absolute", left: 160, top: 330 + i * 230 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
                  <span style={{ fontFamily: SERIF, fontSize: 52, color: C.cream }}>{n}</span>
                  <span style={{ fontFamily: SERIF_I, fontSize: 28, color: C.cream2 }}>{sub}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 16 }}>
                  <div style={{ width: ((v as number) / 8500) * 1100 * k, height: 60, background: col as string }} />
                  <span style={{ fontFamily: SERIF, fontSize: 46, color: C.cream, opacity: k }}>≈ {(v as number).toLocaleString("en-US")}</span>
                </div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 160, bottom: 90 }}>
            <Kicker size={20}>National Park Service · Yorktown</Kicker>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tOct - 0.2} b={b + 0.6}>
        <Pic id={SURR} grade="paint" from={[0.5, 0.5, 1.0]} to={[0.5, 0.5, 1.12]} k={K(T, tOct, b)} />
        <Vign o={0.5} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: ramp(T, W(11, "surrendered") - 0.3, 0.6) }}>
          <div style={{ fontFamily: SERIF, fontSize: 84, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>October 19, 1781</div>
        </div>
        <Tag T={T} at={tOct + 0.3} until={b + 0.6}>
          {(SURR as string) === "surrender" ? "Surrender of Lord Cornwallis · John Trumbull, 1820 · U.S. Capitol" : "Surrender of Lord Cornwallis at Yorktown · N. Currier, 1852 · Library of Congress"}
        </Tag>
      </Shot>
      <Footnote T={T} at={tFleet + 0.5} until={tLand + 2} n="5">
        Battle of the Chesapeake, Sept. 5, 1781 · Siege of Yorktown, Sept. 28 – Oct. 19, 1781 (NPS)
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 12 · QUICK BEAT ----------
export const S12: React.FC<SceneP> = ({ T }) => (
  <Card T={T}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Star size={46} style={{ opacity: ramp(T, S(12) - 0.3, 0.5), marginBottom: 30 }} />
      <Words
        T={T}
        block
        style={{ fontFamily: SERIF, fontSize: 74, color: C.cream, textAlign: "center", width: 1400, lineHeight: 1.3 }}
        accent={[2]}
        words={[
          ["The decisive American victory", W(12, "The")],
          ["depended on", W(12, "depended")],
          ["a foreign king’s navy.", W(12, "foreign")],
        ]}
      />
    </AbsoluteFill>
  </Card>
);

// ---------- 13 · VICTORY, ON PAPER ----------
export const S13: React.FC<SceneP> = ({ T, b }) => {
  const tOn = W(13, "On");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(13) - 0.4} b={tOn}>
        <Pic id="treaty1" from={[0.5, 0.3, 1.3]} k={0} T={T} end={tOn} fly={S(13) - 0.4} segs={[[S(13) - 0.4, [0.5, 0.35, 1.0], [0.5, 0.35, 1.15]], [W(13, "That"), [0.45, 0.12, 2.6], [0.5, 0.2, 2.4]]]} />
        <Vign />
        <div style={{ position: "absolute", right: 110, top: 160, textAlign: "right", opacity: ramp(T, W(13, "two"), 0.5) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Negotiations in Paris
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 96, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>1781 → 1783</div>
        </div>
      </Shot>
      <Shot T={T} a={tOn - 0.2} b={b + 0.6}>
        <Pic id="treaty2" from={[0.5, 0.75, 1.5]} k={0} T={T} end={b} segs={[[tOn - 0.2, [0.45, 0.62, 1.6], [0.45, 0.7, 1.8]], [W(13, "signed"), [0.55, 0.86, 3.2], [0.5, 0.86, 3.6]], [W(13, "recognized") - 0.3, [0.42, 0.82, 2.0], [0.4, 0.84, 2.3]]]} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 30%, rgba(10,16,28,0.75) 65%)" }} />
        <Quote T={T} at={W(13, "recognized") - 0.3} until={b + 0.6} pre="His Britannic Majesty acknowledges the said United States … to be " key_="free sovereign and Independent States" post="" src="Treaty of Paris, Sept. 3, 1783 · Article 1 · National Archives" inkAt={W(13, "free")} x={1060} y={260} w={720} size={40} />
        <Tag T={T} at={tOn + 0.3} until={W(13, "recognized")} right top={120}>
          Signatures and seals · September 3, 1783
        </Tag>
      </Shot>
      <Footnote T={T} at={W(13, "signed")} until={b} n="6">
        Treaty of Paris, Sept. 3, 1783, Article 1 · National Archives (via Library of Congress)
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 14 · THE HIDDEN COST ----------
const MISS: [number, number][] = [
  [0.152, 0.27], [0.148, 0.33], [0.135, 0.4], [0.15, 0.45], [0.165, 0.5], [0.155, 0.56], [0.16, 0.62], [0.148, 0.68], [0.16, 0.74], [0.15, 0.8], [0.162, 0.86], [0.152, 0.93],
];
const NATIONS: [string, number, number][] = [
  ["Haudenosaunee", 0.5, 0.34],
  ["Shawnee", 0.33, 0.52],
  ["Lenape", 0.42, 0.44],
  ["Miami", 0.3, 0.4],
  ["Cherokee", 0.36, 0.7],
  ["Chickasaw", 0.22, 0.75],
  ["Choctaw", 0.24, 0.8],
  ["Muscogee (Creek)", 0.38, 0.79],
  ["Odawa", 0.3, 0.27],
  ["Potawatomi", 0.2, 0.38],
];
export const MissLine: React.FC<{ p: number }> = ({ p }) => {
  const d = MISS.map(([x, y], i) => `${i ? "L" : "M"}${x * 1000},${y * 1000}`).join(" ");
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <path d={d} fill="none" stroke={C.red} strokeWidth={6} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(200,55,45,0.8))" }} />
    </svg>
  );
};
export const S14: React.FC<SceneP> = ({ T, b }) => {
  const p = ramp(T, W(14, "Mississippi") - 0.6, 1.6, easeIO);
  const none = ramp(T, W(14, "None"), 0.8);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Pic id="treatymap" grade="map" from={[0.45, 0.5, 1.05]} k={0} T={T} end={b} segs={[[S(14) - 0.4, [0.45, 0.5, 1.05], [0.3, 0.55, 1.3]], [W(14, "land"), [0.3, 0.55, 1.9], [0.34, 0.6, 2.1]], [W(14, "None"), [0.38, 0.55, 1.15], [0.36, 0.55, 1.25]]]}>
        <MissLine p={p} />
        {NATIONS.map(([n, x, y], i) => {
          const k = ramp(T, W(14, "home") + i * 0.12, 0.7);
          return (
            <div key={n} style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: "translate(-50%,-50%)", opacity: k * (1 - 0.6 * none), whiteSpace: "nowrap" }}>
              <span style={{ fontFamily: SERIF_I, fontSize: 44, color: "#f4ead2", padding: "2px 12px", background: "rgba(10,16,28,0.55)", textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>{n}</span>
            </div>
          );
        })}
      </Pic>
      <Vign />
      <Illustration o={ramp(T, W(14, "home"), 0.6)} text="Names: approximate homelands · illustration" />
      <div style={{ position: "absolute", left: 120, top: 150, opacity: inOut(T, W(14, "Mississippi"), W(14, "home") + 0.5, 0.5, 0.5) }}>
        <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
          New western border
        </Kicker>
        <div style={{ fontFamily: SERIF, fontSize: 72, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>The Mississippi</div>
      </div>
      <div style={{ position: "absolute", right: 110, bottom: 140, width: 640, padding: "34px 40px", background: "rgba(10,16,28,0.9)", border: `1px solid ${C.rule}`, opacity: ramp(T, W(14, "None") - 0.2, 0.6) }}>
        <Kicker size={20}>Signed by</Kicker>
        <div style={{ fontFamily: SERIF, fontSize: 40, color: C.cream, marginTop: 12, lineHeight: 1.35 }}>
          Great Britain
          <br />
          The United States
        </div>
        <div style={{ height: 1, background: C.rule, margin: "22px 0" }} />
        <Kicker size={20} color={C.red}>
          Native nations named in the treaty: 0
        </Kicker>
      </div>
      <Tag T={T} at={S(14)} until={W(14, "None")}>
        The United States according to the definitive treaty of peace · 1784 · Library of Congress
      </Tag>
    </AbsoluteFill>
  );
};

// ---------- 15 · PULSE (timeline) ----------
export const Timeline: React.FC<{ T: number; items: [string, string, number][]; crack?: number; title?: string }> = ({ T, items, crack = 0, title }) => {
  const x0 = 260, x1 = 1660;
  const first = items[0][2];
  const line = ramp(T, first - 0.6, 1.0, easeIO);
  return (
    <>
      {title ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", opacity: ramp(T, first - 1.2, 0.6) }}>
          <Kicker size={20}>{title}</Kicker>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: x0, top: 540, width: (x1 - x0) * line, height: 2, background: C.cream2 }} />
      {items.map(([y, w, t], i) => {
        const k = ramp(T, t - 0.15, 0.5);
        const x = x0 + ((x1 - x0) * i) / (items.length - 1);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 540, transform: "translateX(-50%)", textAlign: "center", opacity: k }}>
            <div style={{ width: 22, height: 22, borderRadius: 22, background: C.red, margin: "-11px auto 0", transform: `scale(${lerp(2, 1, k)})` }} />
            <div style={{ fontFamily: SERIF, fontSize: 104, color: C.cream, marginTop: 34, transform: `translateY(${(1 - k) * 30}px)` }}>{y}</div>
            <div style={{ marginTop: 10 }}>
              <Kicker size={22} color={C.cream}>
                {w}
              </Kicker>
            </div>
          </div>
        );
      })}
      {crack > 0 ? (
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          <path d="M1180,300 L1150,420 L1210,500 L1160,600 L1230,720 L1190,830" fill="none" stroke={C.red} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
        </svg>
      ) : null}
    </>
  );
};
export const S15: React.FC<SceneP> = ({ T }) => (
  <Card T={T}>
    <Chapter T={T} at={S(15)} n="III" title="The rulebook that failed" />
    <Timeline
      T={T}
      title="So far"
      items={[
        ["1776", "Declared", W(15, "Seventeen")],
        ["1781", "Won", W(15, "Seventeen", 1)],
        ["1783", "Recognized", W(15, "Seventeen", 2)],
      ]}
    />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 170, textAlign: "center", opacity: ramp(T, W(15, "still"), 0.6) }}>
      <div style={{ fontFamily: SERIF_I, fontSize: 48, color: C.cream }}>…and it still didn’t really work.</div>
    </div>
  </Card>
);

// ---------- 16 · THE FIRST RULEBOOK ----------
export const S16: React.FC<SceneP> = ({ T, b }) => {
  const tWhen = W(16, "When");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(16) - 0.4} b={tWhen}>
        <Pic id="articles1" from={[0.5, 0.15, 2.2]} k={0} T={T} end={tWhen} fly={S(16) - 0.4} segs={[[S(16) - 0.4, [0.5, 0.3, 1.0], [0.5, 0.3, 1.2]], [W(16, "made"), [0.4, 0.08, 2.8], [0.5, 0.08, 3.1]], [W(16, "but"), [0.5, 0.45, 1.9], [0.5, 0.5, 2.1]]]} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 30%, rgba(10,16,28,0.82) 65%)" }} />
        <div style={{ position: "absolute", right: 110, top: 170, width: 640, textAlign: "right" }}>
          <div style={{ opacity: ramp(T, W(16, "made"), 0.5) }}>
            <Kicker size={20} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
              Congress was responsible for
            </Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 50, color: C.cream, marginTop: 12, lineHeight: 1.3, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>defense · war debts</div>
          </div>
          <div style={{ marginTop: 44, opacity: ramp(T, W(16, "no"), 0.4) }}>
            <Kicker size={20} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
              Power to tax
            </Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 90, color: C.red, marginTop: 6, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>None</div>
          </div>
        </div>
        <Tag T={T} at={S(16) + 0.3} until={tWhen}>
          Articles of Confederation · in force March 1, 1781 · National Archives
        </Tag>
      </Shot>
      <Shot T={T} a={tWhen - 0.2} b={b + 0.6}>
        <Pic id="articles3" from={[0.5, 0.35, 1.5]} k={0} T={T} end={b} segs={[[tWhen - 0.2, [0.5, 0.35, 1.5], [0.45, 0.4, 1.7]], [W(16, "And"), [0.35, 0.7, 2.4], [0.4, 0.72, 2.7]]]} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 25%, rgba(10,16,28,0.78) 60%)" }} />
        <Quote T={T} at={tWhen + 0.2} until={b + 0.6} pre="…and " key_="to make requisitions from each State for its quota" post=", in proportion to the number of white inhabitants in such State" src="Articles of Confederation · Article IX" inkAt={W(16, "quota") - 0.6} x={1040} y={220} w={740} size={38} />
        <div style={{ position: "absolute", left: 360, top: 560, opacity: ramp(T, W(16, "Many"), 0.3) }}>
          <div style={{ display: "inline-block", border: `4px solid ${C.red}`, padding: "10px 26px", transform: `rotate(-9deg) scale(${lerp(1.35, 1, ramp(T, W(16, "Many"), 0.3))})`, background: "rgba(10,16,28,0.35)" }}>
            <span style={{ fontFamily: COND, fontSize: 78, color: C.red, letterSpacing: "0.1em" }}>UNPAID</span>
          </div>
        </div>
      </Shot>
      <Footnote T={T} at={W(16, "quota") + 0.4} until={b} n="7">
        Articles of Confederation (in force 1781), Articles VIII–IX
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 17 · THE 1786 TEST (Massachusetts) ----------
const TOWNS: [string, number, number, string][] = [
  ["Northampton", 0.386, 0.68, "Aug. 29, 1786"],
  ["Worcester", 0.57, 0.66, "Sept. 5, 1786"],
  ["Great Barrington", 0.225, 0.72, "Sept. 12, 1786"],
  ["Concord", 0.655, 0.55, "Sept. 12, 1786"],
];
export const S17: React.FC<SceneP> = ({ T, b }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Pic id="mitchell-ma" grade="map" from={[0.45, 0.55, 1.12]} k={0} T={T} end={b} segs={[[S(17) - 0.4, [0.5, 0.55, 1.12], [0.48, 0.58, 1.25]], [W(17, "farmers"), [0.32, 0.68, 1.9], [0.36, 0.68, 2.1]], [W(17, "So"), [0.45, 0.62, 1.2], [0.45, 0.62, 1.32]]]}>
      {TOWNS.map(([n, x, y], i) => {
        const k = ramp(T, W(17, "marched") - 0.3 + i * 0.45, 0.4);
        return (
          <div key={n} style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, opacity: ramp(T, W(17, "western"), 0.5) }}>
            <div style={{ position: "absolute", width: 30, height: 30, borderRadius: 30, left: -15, top: -15, background: k > 0 ? C.red : C.cream, boxShadow: `0 0 ${24 * k}px rgba(200,55,45,0.9)`, border: "3px solid #1b1410", transform: `scale(${lerp(1, 1.25, k)})` }} />
            <div style={{ position: "absolute", left: 26, top: -24, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 700, fontSize: 28, padding: "4px 10px", background: "rgba(10,16,28,0.72)", letterSpacing: "0.12em", color: "#fbf3e2", textTransform: "uppercase", textShadow: "0 2px 8px rgba(0,0,0,1), 0 0 3px rgba(0,0,0,1)" }}>
              {n}
              <div style={{ fontWeight: 500, letterSpacing: "0.05em", fontSize: 22, opacity: k, color: "#ffb4a6", textTransform: "none" }}>court closed</div>
            </div>
          </div>
        );
      })}
    </Pic>
    <Vign o={0.6} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,16,28,0.8) 0%, rgba(10,16,28,0) 35%)" }} />
    <div style={{ position: "absolute", left: 96, top: 150, opacity: ramp(T, S(17), 0.6) }}>
      <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
        Massachusetts · 1786
      </Kicker>
      <div style={{ fontFamily: SERIF, fontSize: 60, color: C.cream, marginTop: 10, textShadow: "0 4px 30px rgba(0,0,0,0.95)", opacity: ramp(T, W(17, "faced"), 0.5) }}>Debts · taxes · foreclosures</div>
    </div>
    <Illustration o={ramp(T, W(17, "marched"), 0.5)} text="Pins: illustration · positions approximate" />
    <Tag T={T} at={S(17) + 0.3} until={b + 0.5}>
      Massachusetts Bay on John Mitchell’s map, 1755 · Library of Congress
    </Tag>
  </AbsoluteFill>
);

// ---------- 18 · SHAYS' REBELLION ----------
export const S18: React.FC<SceneP> = ({ T, b }) => {
  const tIn = W(18, "In"), tCon = W(18, "Congress"), tSo = W(18, "So"), tUnder = W(18, "under");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(18) - 0.4} b={tIn}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 210, top: 70, width: 620, height: 940, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
            <Pic id="shaysproc" grade="print" from={[0.5, 0.28, 1.0]} to={[0.5, 0.25, 1.3]} k={K(T, S(18), tIn)} fw={620} fh={940} T={T} fly={S(18) - 0.4}>
            </Pic>
          </div>
          <div style={{ position: "absolute", left: 960, top: 330, width: 800 }}>
            <Kicker size={21}>One of the leaders</Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 104, color: C.cream, marginTop: 10, lineHeight: 1.05, opacity: ramp(T, W(18, "Daniel") - 0.2, 0.5) }}>Daniel Shays</div>
            <div style={{ fontFamily: SERIF, fontSize: 48, color: C.cream, marginTop: 20, lineHeight: 1.25, opacity: ramp(T, W(18, "captain"), 0.5) }}>Former captain, Continental Army</div>
            <div style={{ fontFamily: SERIF_I, fontSize: 30, color: C.cream2, marginTop: 30, lineHeight: 1.4, opacity: ramp(T, W(18, "captain") + 0.6, 0.6) }}>
              A 1787 proclamation offering a reward for Shays and three other leaders
            </div>
            <Kicker size={20} style={{ marginTop: 30, opacity: ramp(T, W(18, "captain") + 0.6, 0.6) }}>
              Supreme Executive Council of Pennsylvania · Library of Congress
            </Kicker>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tIn - 0.2} b={tCon}>
        <Pic id="mitchell-ma" grade="map" from={[0.42, 0.72, 2.1]} to={[0.4, 0.75, 2.8]} k={K(T, tIn, tCon)}>
          <Ring x={0.396} y={0.75} rx={0.03} ry={0.055} p={ramp(T, W(18, "Springfield") - 0.4, 0.9, easeIO)} stroke={6} />
        </Pic>
        <Vign />
        <div style={{ position: "absolute", right: 110, top: 150, textAlign: "right", opacity: ramp(T, W(18, "arsenal") - 0.2, 0.6) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            January 25, 1787
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>The Springfield arsenal</div>
        </div>
        <Footnote T={T} at={W(18, "arsenal")} until={tCon} n="8">
          Springfield arsenal, Jan. 25, 1787 · Springfield Armory National Historic Site (NPS)
        </Footnote>
      </Shot>
      <Shot T={T} a={tCon - 0.2} b={tSo}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
            <Kicker size={20}>What Congress could send</Kicker>
            <div style={{ display: "flex", justifyContent: "center", gap: 160, marginTop: 50 }}>
              {[
                ["Troops", W(18, "troops")],
                ["Money", W(18, "money")],
              ].map(([l, t]) => (
                <div key={l as string} style={{ opacity: ramp(T, (t as number) - 0.2, 0.4) }}>
                  <div style={{ fontFamily: SERIF, fontSize: 200, color: C.red, lineHeight: 1 }}>0</div>
                  <Kicker size={22} color={C.cream}>
                    {l as string}
                  </Kicker>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tSo - 0.2} b={tUnder}>
        <Pic id="bostonharbor" grade="map" from={[0.45, 0.35, 1.2]} to={[0.4, 0.33, 1.6]} k={K(T, tSo, tUnder)} T={T} fly={tSo - 0.2} />
        <Vign />
        <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,16,28,0.85) 0%, rgba(10,16,28,0) 55%)" }} />
        <div style={{ position: "absolute", right: 110, top: 160, textAlign: "right", opacity: ramp(T, W(18, "paid") - 0.2, 0.6) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Governor James Bowdoin’s army
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 66, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>Paid for by Boston merchants</div>
        </div>
        <Tag T={T} at={tSo + 0.3} until={tUnder}>
          A new plan of Boston Harbour · 1775 · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tUnder - 0.2} b={b + 0.6}>
        <Pic id={SURR} grade="paint" from={(SURR as string) === "surrender" ? [0.5, 0.5, 1.15] : [0.5, 0.5, 1.4]} to={(SURR as string) === "surrender" ? [0.5, 0.47, 1.45] : [0.5, 0.5, 1.8]} k={K(T, tUnder, b)} />
        <Vign o={0.6} />
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,16,28,0.88) 0%, rgba(10,16,28,0) 40%)" }} />
        <div style={{ position: "absolute", left: 120, bottom: 150, opacity: ramp(T, W(18, "Benjamin") - 0.2, 0.6) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Yorktown, 1781 · then Massachusetts, 1787
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 72, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>Gen. Benjamin Lincoln</div>
        </div>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 19 · BEAT ----------
export const S19: React.FC<SceneP> = ({ T }) => (
  <Card T={T}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Words
        T={T}
        block
        style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, textAlign: "center", width: 1500, lineHeight: 1.3 }}
        accent={[2]}
        words={[
          ["A country that couldn’t protect", W(19, "A")],
          ["its own armory", W(19, "its")],
          ["had to pass the hat", W(19, "had")],
          ["to raise an army.", W(19, "to", 1)],
        ]}
      />
    </AbsoluteFill>
  </Card>
);

export { inOut };
