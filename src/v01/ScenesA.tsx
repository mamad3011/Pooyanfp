// Footnote America · Video 01 · scenes 1–8 (hook → the colonies → the tea)
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, COND, Card, Chapter, Dust, Footnote, Illustration, Ink, Kicker, Pic, Quote, Ring, S, SANS, SERIF, SERIF_I, Star, Tag, W, Words, clamp01, ease, easeIO, inOut, lerp, ramp } from "./kit";

export type SceneP = { T: number; a: number; b: number };
const K = (T: number, a: number, b: number) => clamp01((T - a) / (b - a));

/** show children only inside [a,b] with a soft cross-fade */
export const Shot: React.FC<{ T: number; a: number; b: number; children: React.ReactNode; fi?: number; fo?: number }> = ({ T, a, b, children, fi = 0.45, fo = 0.45 }) => {
  const o = inOut(T, a, b, fi, fo);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** the British Union flag as flown 1606–1801 (no St Patrick's saltire) */
export const UnionFlag: React.FC<{ w: number; o: number }> = ({ w, o }) => (
  <svg width={w} height={w / 2} viewBox="0 0 60 30" style={{ opacity: o, filter: "sepia(0.35) saturate(0.8) drop-shadow(0 10px 30px rgba(0,0,0,0.6))" }}>
    <rect width="60" height="30" fill="#1f2f5a" />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ece4d2" strokeWidth="6" />
    <path d="M30,0 v30 M0,15 h60" stroke="#ece4d2" strokeWidth="10" />
    <path d="M30,0 v30 M0,15 h60" stroke="#b3322a" strokeWidth="6" />
  </svg>
);

// ---------- 01 · HOOK ----------
export const S01: React.FC<SceneP> = ({ T }) => {
  const tNot = W(1, "Not"), tAnd = W(1, "And");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={-1} b={tNot - 0.1} fi={0.01}>
        <Pic id="decl" from={[0.7, 0.062, 5.2]} k={K(T, 0, tNot)} T={T} end={tNot} segs={[[0, [0.7, 0.04, 5.6], [0.71, 0.05, 5.0]], [W(1, "thirteen") - 0.05, [0.76, 0.106, 3.6], [0.72, 0.1, 3.2]]]}>
          <Ink x0={0.628} y0={0.024} x1={0.811} y1={0.052} p={ramp(T, W(1, "July"), 1.2, easeIO)} wash={0.18} />
          <Ink x0={0.561} y0={0.086} x1={0.922} y1={0.126} p={ramp(T, W(1, "free"), 1.0, easeIO)} wash={0.14} />
        </Pic>
        <Tag T={T} at={0.4} until={tNot} right>
          Declaration of Independence · 1776 · engraved facsimile, 1823
        </Tag>
      </Shot>
      <Shot T={T} a={tNot - 0.25} b={tAnd - 0.1}>
        <Pic id="decl" contain from={[1.05, 0.52, 0.94]} to={[1.03, 0.5, 0.98]} k={K(T, tNot, tAnd)} />
        <div style={{ position: "absolute", left: 1010, top: 330, width: 800 }}>
          <Kicker size={20}>Governments that recognized it · 1776</Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 260, color: C.cream, lineHeight: 1.05, marginTop: 10, opacity: ramp(T, W(1, "government"), 0.5) }}>0</div>
          <div style={{ width: 420 * ramp(T, W(1, "agreed"), 0.7), height: 2, background: C.red, marginTop: 10 }} />
        </div>
      </Shot>
      <Shot T={T} a={tAnd - 0.25} b={S(2) + 0.6}>
        <Pic id="lexington" grade="print" from={[0.5, 0.48, 1.05]} to={[0.42, 0.5, 1.3]} k={K(T, tAnd, S(2) + 0.6)} T={T} fly={tAnd - 0.25} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0.0) 40%, rgba(10,16,28,0.75) 100%)" }} />
        <div style={{ position: "absolute", right: 110, top: 330, textAlign: "right" }}>
          <Kicker size={20}>The war had already begun</Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 96, color: C.cream, marginTop: 14, opacity: ramp(T, W(1, "already"), 0.5) }}>April 19, 1775</div>
          <div style={{ fontFamily: SERIF_I, fontSize: 40, color: C.cream2, marginTop: 10, opacity: ramp(T, W(1, "year"), 0.5) }}>fourteen months before July 4th</div>
        </div>
        <Tag T={T} at={tAnd + 0.3} until={S(2) + 2}>
          Battle of Lexington · engraving after Elkanah Tisdale, 1790 · Library of Congress
        </Tag>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 02 · PROMISE ----------
const DOCS: [string, string, string, string][] = [
  ["decl", "Declaration", "1776", "0.5,0.35"],
  ["articles1", "Articles of Confederation", "1781", "0.5,0.3"],
  ["treaty1", "Treaty of Paris", "1783", "0.5,0.3"],
  ["const1", "Constitution", "1787", "0.5,0.25"],
];
export const S02: React.FC<SceneP> = ({ T }) => {
  const tFull = W(2, "The", 1), tLet = W(2, "Let's");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(2) - 0.2} b={tFull}>
        <Pic id="durand-decl" grade="print" from={[0.5, 0.5, 1.0]} k={0} T={T} end={tFull} segs={[[S(2) - 0.2, [0.5, 0.5, 1.0], [0.5, 0.48, 1.1]], [W(2, "they"), [0.6, 0.55, 1.9], [0.58, 0.52, 2.15]]]} />
        <AbsoluteFill style={{ background: "rgba(10,16,28,0.55)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center" }}>
          <Kicker size={22} style={{ opacity: ramp(T, S(2), 0.6) }}>The official story</Kicker>
          <Words
            T={T}
            style={{ fontFamily: SERIF, fontSize: 88, color: C.cream, marginTop: 30 }}
            words={[
              ["Declared.", W(2, "declared")],
              ["Won.", W(2, "won")],
              ["The end.", W(2, "end")],
            ]}
          />
        </div>
      </Shot>
      <Shot T={T} a={tFull - 0.2} b={tLet - 0.15}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 96, top: 120 }}>
            <Kicker size={22} color={C.cream}>
              The footnotes
            </Kicker>
          </div>
          {DOCS.map(([id, name, yr], i) => {
            const k = ramp(T, W(2, "four") + i * 0.18, 0.8);
            const x = 150 + i * 420;
            const hide = i === 3 ? 1 : 1;
            return (
              <div key={id} style={{ position: "absolute", left: x + (1 - k) * 120, top: 230, width: 330, opacity: k * hide }}>
                <div style={{ position: "relative", width: 330, height: 430, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `rotate(${(i - 1.5) * 1.2}deg)` }}>
                  <Pic id={id as never} from={[0.5, id === "decl" ? 0.3 : 0.32, 1.0]} k={0} fw={330} fh={430} />
                </div>
                <div style={{ marginTop: 34, fontFamily: SERIF, color: C.cream, fontSize: 30 }}>{name}</div>
                <div style={{ marginTop: 8, fontFamily: SANS, color: C.cream2, fontSize: 22, letterSpacing: "0.2em" }}>{yr}</div>
              </div>
            );
          })}
          {/* thirteen years */}
          <div style={{ position: "absolute", left: 150, top: 830, width: 1590 * ramp(T, W(2, "thirteen"), 1.4, easeIO), height: 2, background: C.cream2 }} />
          <div style={{ position: "absolute", left: 150, top: 852, opacity: ramp(T, W(2, "thirteen"), 0.6) }}>
            <Kicker size={21}>1776</Kicker>
          </div>
          <div style={{ position: "absolute", right: 180, top: 852, opacity: ramp(T, W(2, "years"), 0.6) }}>
            <Kicker size={21}>1789 · thirteen years</Kicker>
          </div>
          {/* one number */}
          <div style={{ position: "absolute", left: 1410, top: 300, width: 330, textAlign: "center", opacity: ramp(T, W(2, "one", 1), 0.5) }}>
            <div style={{ display: "inline-block", padding: "26px 40px", background: "rgba(10,16,28,0.9)", border: `1.5px solid ${C.red}` }}>
              <div style={{ fontFamily: SERIF, fontSize: 92, color: C.red, lineHeight: 1 }}>✱</div>
              <Kicker size={20} color={C.red} style={{ marginTop: 8 }}>
                One number
              </Kicker>
            </div>
            <div style={{ marginTop: 18, opacity: ramp(T, W(2, "eighty"), 0.5) }}>
              <Kicker size={20} color={C.cream}>
                ≈ 80 years of power
              </Kicker>
            </div>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tLet - 0.15} b={S(3) + 0.4}>
        <Card T={T}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <Kicker size={20} style={{ opacity: ramp(T, tLet, 0.6) }}>
              Footnote America <Star size={20} />
            </Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 76, color: C.cream, marginTop: 34, lineHeight: 1.2, opacity: ramp(T, tLet + 0.1, 0.8), transform: `scale(${lerp(1.04, 1, ramp(T, tLet, 1.2))})` }}>
              America Declared Independence
              <br />
              Before It Won It<span style={{ color: C.red, fontSize: 50, verticalAlign: "super" }}>✱</span>
            </div>
          </AbsoluteFill>
        </Card>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 03 · THE WRONG ASSUMPTION ----------
const Calendar: React.FC<{ T: number; month: string; first: number; days: number; ring?: number; ringP?: number; glow?: number; glowP?: number; dim?: number; scale?: number }> = ({ month, first, days, ring, ringP = 0, glow, glowP = 0, dim, scale = 1 }) => {
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  return (
    <div style={{ width: 620 * scale, padding: 34 * scale, background: "#e8dcc2", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", color: "#2a2118", transform: `scale(1)` }}>
      <div style={{ fontFamily: SERIF, fontSize: 44 * scale, textAlign: "center", letterSpacing: "0.04em" }}>{month}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginTop: 22 * scale, rowGap: 10 * scale }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontFamily: SANS, fontSize: 16 * scale, fontWeight: 700, letterSpacing: "0.2em", color: "#7a6a52" }}>
            {d}
          </div>
        ))}
        {cells.map((d, i) => (
          <div key={i} style={{ position: "relative", textAlign: "center", fontFamily: SERIF, fontSize: 30 * scale, lineHeight: `${56 * scale}px`, opacity: dim !== undefined && d !== ring && d !== glow ? dim : 1 }}>
            {d ?? ""}
            {d === glow ? <div style={{ position: "absolute", inset: `${4 * scale}px ${12 * scale}px`, border: `3px solid #2a2118`, borderRadius: 4, opacity: glowP }} /> : null}
            {d === ring ? (
              <svg viewBox="0 0 100 100" style={{ position: "absolute", left: "50%", top: "50%", width: 86 * scale, height: 86 * scale, transform: "translate(-50%,-50%) rotate(-12deg)", overflow: "visible" }}>
                <ellipse cx="50" cy="50" rx="44" ry="38" fill="none" stroke={C.red} strokeWidth="5" strokeDasharray="260" strokeDashoffset={260 * (1 - ringP)} strokeLinecap="round" />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export const S03: React.FC<SceneP> = ({ T }) => {
  const tFoot = W(3, "Footnote"), tJohn = W(3, "John"), tJ4 = W(3, "July", 1), tWhat = W(3, "What");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* the calendar of July 1776 (July 1, 1776 was a Monday) */}
      <Shot T={T} a={S(3) - 0.3} b={tJohn - 0.1}>
        <Card T={T}>
          <div style={{ position: "absolute", left: lerp(650, 1130, ramp(T, W(3, "voted") - 0.6, 1.0, easeIO)), top: 170 }}>
            <Calendar
              T={T}
              month="July 1776"
              first={1}
              days={31}
              glow={4}
              glowP={ramp(T, W(3, "birthday"), 0.4) * (1 - 0.6 * ramp(T, W(3, "July"), 0.5))}
              ring={2}
              ringP={ramp(T, W(3, "second"), 0.8, easeIO)}
              dim={T > W(3, "July") ? 0.35 : 1}
            />
          </div>
          <div style={{ position: "absolute", left: 120, top: 380, opacity: 1 - ramp(T, W(3, "voted") - 0.6, 0.6) }}>
            <Words
              T={T}
              style={{ fontFamily: SERIF_I, fontSize: 54, color: C.cream, lineHeight: 1.5, width: 480 }}
              words={[
                ["One day.", W(3, "one")],
                ["One signature.", W(3, "one", 1)],
                ["One nation.", W(3, "one", 2)],
              ]}
            />
          </div>
          {/* the Lee Resolution, adopted July 2 */}
          <div style={{ position: "absolute", left: 150, top: 100, width: 520, height: 820, overflow: "hidden", opacity: ramp(T, W(3, "voted"), 0.8), transform: `translateY(${(1 - ramp(T, W(3, "voted"), 0.9)) * 40}px)`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
            <Pic id="lee" from={[0.5, 0.42, 1.0]} to={[0.5, 0.35, 1.25]} k={K(T, W(3, "voted"), tJohn)} fw={520} fh={820} T={T} fly={W(3, "voted") - 0.1} />
          </div>
          <Tag T={T} at={W(3, "voted") + 0.4} until={tJohn} right top={990}>
            Lee Resolution · adopted July 2, 1776 · National Archives
          </Tag>
        </Card>
      </Shot>
      {/* John Adams to Abigail, July 3, 1776 */}
      <Shot T={T} a={tJohn - 0.2} b={tJ4 - 0.1}>
        <Pic id="adams1796" grade="print" from={[0.62, 0.4, 1.35]} to={[0.62, 0.38, 1.6]} k={K(T, tJohn, tJ4)} T={T} fly={tJohn - 0.2} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 35%, rgba(10,16,28,0.7) 75%)" }} />
        <Quote T={T} at={tJohn + 0.3} until={tJ4} pre="" key_="The Second Day of July 1776, will be the most memorable Epocha" post=", in the History of America." src="John Adams to Abigail Adams, July 3, 1776 · Adams Papers, Massachusetts Historical Society" inkAt={W(3, "sure")} x={1060} y={250} w={720} size={40} />
        <Tag T={T} at={tJohn + 0.3} until={tJ4}>
          John Adams · engraving, 1796 · Library of Congress
        </Tag>
      </Shot>
      {/* the signing, August */}
      <Shot T={T} a={tJ4 - 0.2} b={tWhat - 0.1}>
        <Pic id="decl" from={[0.5, 0.2, 1.5]} k={0} T={T} end={tWhat} segs={[[tJ4 - 0.2, [0.4, 0.2, 2.2], [0.45, 0.3, 2.0]], [W(3, "most", 1), [0.47, 0.8, 3.6], [0.47, 0.83, 3.0]]]} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(10,16,28,0) 40%, rgba(10,16,28,0.6) 100%)" }} />
        <div style={{ position: "absolute", right: 110, top: 120, textAlign: "right", opacity: ramp(T, W(3, "August"), 0.4) }}>
          <div style={{ display: "inline-block", border: `3px solid ${C.red}`, padding: "14px 26px", transform: `rotate(-6deg) scale(${lerp(1.3, 1, ramp(T, W(3, "August"), 0.35))})`, background: "rgba(10,16,28,0.55)" }}>
            <div style={{ fontFamily: COND, fontSize: 64, color: C.red, letterSpacing: "0.08em" }}>AUG. 2, 1776</div>
          </div>
        </div>
        <Tag T={T} at={tJ4 + 0.3} until={tWhat}>
          July 4: wording approved · August 2: most delegates sign
        </Tag>
      </Shot>
      {/* what existed that summer */}
      <Shot T={T} a={tWhat - 0.2} b={S(4) + 0.3}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 96, top: 120 }}>
            <Kicker size={20} color={C.cream}>
              What existed in the summer of 1776
            </Kicker>
          </div>
          {[
            ["A declaration", "decl", W(3, "declaration"), [0.5, 0.3, 1.0]],
            ["A Congress that could not tax", "durand-decl", W(3, "Congress", 2), [0.5, 0.5, 1.0]],
            ["Thirteen colonies becoming states", "mitchell", W(3, "thirteen"), [0.6, 0.45, 2.3]],
          ].map(([label, id, t, v], i) => {
            const k = ramp(T, (t as number) - 0.1, 0.8);
            return (
              <div key={i} style={{ position: "absolute", left: 150 + i * 560, top: 250, width: 500, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
                <div style={{ position: "relative", width: 500, height: 520, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }}>
                  <Pic id={id as never} grade={id === "durand-decl" ? "print" : id === "mitchell" ? "map" : "doc"} from={v as never} to={[(v as number[])[0], (v as number[])[1], (v as number[])[2] * 1.1]} k={K(T, t as number, S(4))} fw={500} fh={520} />
                </div>
                <div style={{ display: "flex", gap: 14, marginTop: 30, alignItems: "baseline" }}>
                  <span style={{ fontFamily: SERIF, color: C.red, fontSize: 26 }}>{i + 1}</span>
                  <span style={{ fontFamily: SERIF, color: C.cream, fontSize: 32 }}>{label as string}</span>
                </div>
              </div>
            );
          })}
        </Card>
      </Shot>
      <Footnote T={T} at={tFoot} until={tJohn - 0.2} n="1">
        Journals of the Continental Congress, July 2 & 4, 1776 (Library of Congress)
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 04 · OPEN LOOP 1 ----------
export const S04: React.FC<SceneP> = ({ T, b }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Pic id="mitchell" grade="map" from={[0.52, 0.42, 1.0]} k={0} T={T} end={b} segs={[[S(4) - 0.4, [0.52, 0.42, 1.0], [0.56, 0.42, 1.3]], [W(4, "And"), [0.6, 0.36, 2.4], [0.62, 0.34, 2.8]]]} />
    <Vign />
    <div style={{ position: "absolute", right: 120, top: 150, opacity: ramp(T, W(4, "King") - 0.4, 0.8), transform: `translateY(${(1 - ramp(T, W(4, "King") - 0.4, 0.9)) * 30}px)` }}>
      <UnionFlag w={300} o={1} />
    </div>
    <Chapter T={T} at={S(4)} n="I" title="Thirteen colonies" />
    <Tag T={T} at={S(4) + 0.6} until={b + 1}>
      John Mitchell · British and French Dominions in North America · 1755 · Library of Congress
    </Tag>
  </AbsoluteFill>
);
const Vign: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(10,16,28,0) 45%, rgba(10,16,28,0.7) 100%)" }} />;

// ---------- 05 · ONE PEOPLE? ----------
const COLONIES = ["New Hampshire", "Massachusetts", "Rhode Island", "Connecticut", "New York", "New Jersey", "Pennsylvania", "Delaware", "Maryland", "Virginia", "North Carolina", "South Carolina", "Georgia"];
export const S05: React.FC<SceneP> = ({ T, b }) => {
  const tTw = W(5, "Twenty");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(5) - 0.4} b={tTw + 0.2}>
        <Pic id="joinordie" grade="print" from={[0.42, 0.36, 2.0]} k={0} T={T} end={tTw} fly={S(5) - 0.4} segs={[[S(5) - 0.4, [0.45, 0.45, 1.05], [0.45, 0.45, 1.2]], [W(5, "snake"), [0.82, 0.33, 2.6], [0.7, 0.33, 2.4]], [W(5, "words"), [0.48, 0.72, 2.3], [0.48, 0.74, 2.6]], [W(5, "It"), [0.3, 0.4, 2.0], [0.4, 0.42, 1.7]]]}>
          <Ink x0={0.2} y0={0.705} x1={0.77} y1={0.78} p={ramp(T, W(5, "Join"), 1.0, easeIO)} wash={0.12} />
        </Pic>
        <Vign />
        <Tag T={T} at={S(5) + 0.4} until={W(5, "Twenty")} right top={120}>
          Join, or Die · Pennsylvania Gazette · May 9, 1754
        </Tag>
        <div style={{ position: "absolute", right: 110, bottom: 200, textAlign: "right", opacity: inOut(T, W(5, "plea"), tTw, 0.5, 0.4) }}>
          <div style={{ fontFamily: SERIF_I, fontSize: 64, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>A plea, not a description.</div>
        </div>
      </Shot>
      <Shot T={T} a={tTw - 0.2} b={b + 0.6}>
        <Pic id="mitchell" grade="map" from={[0.56, 0.47, 2.0]} to={[0.57, 0.45, 2.3]} k={K(T, tTw, b)} />
        <AbsoluteFill style={{ background: "rgba(10,16,28,0.62)" }} />
        <div style={{ position: "absolute", left: 120, top: 120 }}>
          <Kicker size={20} color={C.cream}>
            Twenty years later · 1774
          </Kicker>
        </div>
        <div style={{ position: "absolute", left: 120, top: 210, display: "grid", gridTemplateColumns: "repeat(5, 320px)", columnGap: 26, rowGap: 22 }}>
          {COLONIES.map((c, i) => {
            const k = ramp(T, W(5, "thirteen") - 0.3 + i * 0.09, 0.6);
            const money = ramp(T, W(5, "money") - 0.2 + i * 0.05, 0.5);
            return (
              <div key={c} style={{ opacity: k, transform: `translateY(${(1 - k) * 24}px)`, border: `1px solid ${C.rule}`, background: "rgba(10,16,28,0.75)", padding: "22px 22px 18px" }}>
                <div style={{ fontFamily: SERIF, fontSize: 28, color: C.cream }}>{c}</div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
                  <Kicker size={20}>Own government</Kicker>
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 15, color: C.red, opacity: money, letterSpacing: "0.15em" }}>OWN MONEY</span>
                </div>
              </div>
            );
          })}
        </div>
      </Shot>
      <Footnote T={T} at={W(5, "Benjamin")} until={W(5, "plea")} n="2">
        Benjamin Franklin, Pennsylvania Gazette, May 9, 1754 · Library of Congress
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 06 · IT STARTED WITH MONEY ----------
export const S06: React.FC<SceneP> = ({ T, b }) => {
  const tLon = W(6, "London"), tSt = W(6, "Stamp"), tNews = W(6, "newspapers"), tPlay = W(6, "even");
  const g = ramp(T, W(6, "doubled") - 0.3, 1.6, easeIO);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(6) - 0.4} b={tLon}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 160, top: 150 }}>
            <Kicker size={20} color={C.cream}>
              Britain’s national debt
            </Kicker>
            <div style={{ fontFamily: SERIF_I, fontSize: 34, color: C.cream2, marginTop: 14 }}>after the Seven Years’ War</div>
          </div>
          {[
            ["1756", 75, 1],
            ["1763", lerp(75, 133, g), ramp(T, W(6, "nearly") - 0.2, 0.5)],
          ].map(([y, v, o], i) => (
            <div key={i} style={{ position: "absolute", left: 160, top: 420 + i * 220, opacity: o as number }}>
              <Kicker size={21}>{y as string}</Kicker>
              <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 14 }}>
                <div style={{ width: (v as number) * 9.5, height: 70, background: i ? C.red : C.cream2 }} />
                <div style={{ fontFamily: SERIF, fontSize: 56, color: C.cream }}>≈ £{Math.round(v as number)} million</div>
              </div>
            </div>
          ))}
          <div style={{ position: "absolute", left: 160, bottom: 90 }}>
            <Kicker size={20}>Rounded figures · OpenStax U.S. History §5.1</Kicker>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tLon - 0.2} b={tSt - 0.1}>
        <Pic id="george3" grade="print" from={[0.5, 0.42, 1.2]} to={[0.5, 0.36, 1.5]} k={K(T, tLon, tSt)} T={T} fly={tLon - 0.2} />
        <Vign />
        <div style={{ position: "absolute", left: 120, top: 700, opacity: ramp(T, W(6, "pay"), 0.5) }}>
          <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>The colonies should help pay.</div>
          <Kicker size={21} style={{ marginTop: 12 }}>
            London’s decision · 1763–1765
          </Kicker>
        </div>
      </Shot>
      <Shot T={T} a={tSt - 0.2} b={tNews - 0.1}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 230, top: 120, width: 760, height: 840, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
            <Pic id="stampplace" grade="print" from={[0.5, 0.5, 0.85]} to={[0.52, 0.55, 1.15]} k={K(T, tSt, tNews)} fw={760} fh={840} T={T} fly={tSt - 0.2} />
          </div>
          <div style={{ position: "absolute", left: 1080, top: 340, width: 680 }}>
            <Kicker size={21}>London · March 1765</Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 96, lineHeight: 1.1, color: C.cream, marginTop: 16, opacity: ramp(T, W(6, "Stamp"), 0.5) }}>The Stamp Act</div>
            <div style={{ fontFamily: SERIF, fontSize: 46, lineHeight: 1.3, color: C.cream, marginTop: 24, opacity: ramp(T, W(6, "taxed"), 0.6) }}>A tax on almost every piece of printed paper.</div>
            <div style={{ fontFamily: SERIF_I, fontSize: 28, lineHeight: 1.4, color: C.cream2, marginTop: 26, opacity: ramp(T, W(6, "taxed") + 0.8, 0.6) }}>
              A colonial printer’s protest, 1765: “This is the place to affix the stamp.”
            </div>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tNews - 0.2} b={b + 0.6}>
        <Pic id="tombstone" grade="print" from={[0.5, 0.4, 1.05]} k={0} T={T} end={b} fly={tNews - 0.2} segs={[[tNews - 0.2, [0.5, 0.4, 1.05], [0.45, 0.45, 1.25]], [W(6, "legal"), [0.5, 0.16, 2.6], [0.55, 0.16, 2.9]]]} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 30%, rgba(10,16,28,0.8) 70%)", opacity: ramp(T, tPlay - 0.3, 0.6) }} />
        <Tag T={T} at={tNews + 0.2} until={tPlay} top={950}>
          Pennsylvania Journal · Oct. 31, 1765 · “Expiring: in hopes of a resurrection”
        </Tag>
        <Quote T={T} at={tPlay - 0.2} until={b + 0.6} pre="For every pack of such cards, " key_="the sum of one shilling." src="Stamp Act, 1765 · 5 Geo. III, c. 12" inkAt={W(6, "cards")} x={1080} y={300} w={700} size={42} />
      </Shot>
      <Footnote T={T} at={tSt + 0.3} until={b} n="3">
        Stamp Act, 1765 (5 Geo. III, c. 12) · text: Avalon Project, Yale Law School
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 07 · ONE SLOGAN ----------
const Hemi: React.FC<{ n: number; r0: number; r1: number; rows: number; cx: number; cy: number; color: (i: number) => string; k: number; size?: number }> = ({ n, r0, r1, rows, cx, cy, color, k, size = 9 }) => {
  const pts: [number, number][] = [];
  const total = Array.from({ length: rows }, (_, j) => r0 + ((r1 - r0) * j) / (rows - 1)).reduce((s, r) => s + r, 0);
  for (let j = 0; j < rows; j++) {
    const r = r0 + ((r1 - r0) * j) / (rows - 1);
    const m = Math.round((n * r) / total);
    for (let i = 0; i < m; i++) {
      const a = Math.PI * (1 - (i + 0.5) / m);
      pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]);
    }
  }
  pts.sort((p, q) => Math.atan2(cy - q[1], q[0] - cx) - Math.atan2(cy - p[1], p[0] - cx));
  return (
    <>
      {pts.slice(0, n).map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size, background: color(i), opacity: clamp01(k * pts.length * 1.0 - i * 0.9 + 1) }} />
      ))}
    </>
  );
};
export const S07: React.FC<SceneP> = ({ T, b }) => {
  const tTh = W(7, "Their"), tPar = W(7, "Parliament", 1), tIn = W(7, "In");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(7) - 0.4} b={tTh}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 140, top: 150, width: 640 }}>
            <Kicker size={21}>In the colonies</Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 46, color: C.cream, marginTop: 16 }}>13 elected assemblies</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(13, 1fr)", gap: 10, marginTop: 70 }}>
              {Array.from({ length: 13 }).map((_, i) => {
                const k = ramp(T, W(7, "elected") - 0.3 + i * 0.06, 0.5);
                return <div key={i} style={{ height: 220 * k, alignSelf: "end", background: C.cream2, opacity: 0.85, marginTop: 220 * (1 - k) }} />;
              })}
            </div>
          </div>
          <div style={{ position: "absolute", left: 960, top: 150, width: 860 }}>
            <Kicker size={21}>In London</Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 46, color: C.cream, marginTop: 16 }}>House of Commons · 558 seats</div>
          </div>
          <Hemi n={558} r0={150} r1={360} rows={9} cx={1390} cy={720} color={() => C.cream2} k={ramp(T, W(7, "What") - 0.4, 1.6, easeIO)} size={10} />
          <div style={{ position: "absolute", left: 1190, top: 760, width: 400, textAlign: "center", opacity: ramp(T, W(7, "single"), 0.5) }}>
            <Kicker size={20} color={C.cream}>
              Members from the colonies
            </Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 120, color: C.red, lineHeight: 1.1 }}>0</div>
          </div>
        </Card>
      </Shot>
      <Shot T={T} a={tTh - 0.2} b={tPar - 0.1}>
        <Card T={T}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <Words
              T={T}
              style={{ fontFamily: SERIF, fontSize: 92, color: C.cream, textAlign: "center", width: 1500, lineHeight: 1.25, letterSpacing: "0.02em" }}
              accent={[2]}
              words={[
                ["No", W(7, "no")],
                ["taxation", W(7, "taxation")],
                ["without", W(7, "without")],
                ["representation.", W(7, "representation")],
              ]}
            />
          </AbsoluteFill>
        </Card>
      </Shot>
      <Shot T={T} a={tPar - 0.2} b={tIn - 0.1}>
        <Card T={T}>
          <div style={{ position: "absolute", left: 160, top: 200 }}>
            <div style={{ display: "inline-block", border: `3px solid ${C.red}`, padding: "12px 24px", transform: `rotate(-4deg) scale(${lerp(1.3, 1, ramp(T, W(7, "repealed"), 0.35))})`, opacity: ramp(T, W(7, "repealed"), 0.3) }}>
              <span style={{ fontFamily: COND, fontSize: 54, color: C.red, letterSpacing: "0.08em" }}>STAMP ACT REPEALED · 1766</span>
            </div>
          </div>
          <div style={{ position: "absolute", left: 160, top: 440 }}>
            <Kicker size={21} style={{ opacity: ramp(T, W(7, "new"), 0.5) }}>
              New duties · Townshend Acts · 1767
            </Kicker>
          </div>
          {[
            ["Glass", W(7, "glass")],
            ["Paper", W(7, "paper")],
            ["Tea", W(7, "tea")],
          ].map(([w, t], i) => {
            const k = ramp(T, (t as number) - 0.1, 0.45);
            return (
              <div key={i} style={{ position: "absolute", left: 160 + i * 540, top: 540, opacity: k, transform: `translateY(${(1 - k) * -40}px)` }}>
                <div style={{ fontFamily: SERIF, fontSize: 120, color: i === 2 ? C.cream : C.cream2 }}>{w as string}</div>
                <div style={{ width: 360, height: 1.5, background: i === 2 ? C.red : C.rule, marginTop: 10 }} />
              </div>
            );
          })}
        </Card>
      </Shot>
      <Shot T={T} a={tIn - 0.2} b={b + 0.6}>
        <Pic id="teaparty" grade="paint" from={[0.5, 0.48, 1.0]} k={0} T={T} end={b} segs={[[tIn - 0.2, [0.5, 0.45, 1.05], [0.48, 0.45, 1.2]], [W(7, "Boston"), [0.66, 0.42, 2.3], [0.62, 0.4, 2.6]], [W(7, "three"), [0.4, 0.58, 2.1], [0.38, 0.55, 1.8]]]} />
        <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,16,28,0.85) 0%, rgba(10,16,28,0) 50%)" }} />
        <div style={{ position: "absolute", right: 110, top: 380, textAlign: "right" }}>
          <Kicker size={20} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            Boston · December 16, 1773
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 120, color: C.cream, marginTop: 10, opacity: ramp(T, W(7, "three") - 0.1, 0.5), textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>342 chests</div>
        </div>
        <Footnote T={T} at={W(7, "three")} until={b + 0.5} n="✱">
          Boston Gazette, Dec. 20, 1773: “342 chests” · lithograph: Sarony & Major, 1846 · Library of Congress
        </Footnote>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 08 · QUICK QUESTION ----------
export const S08: React.FC<SceneP> = ({ T }) => (
  <Card T={T}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Words
        T={T}
        block
        style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, textAlign: "center", width: 1300, lineHeight: 1.35 }}
        accent={[3]}
        words={[
          ["If you paid the tax,", W(8, "If")],
          ["and no one you elected", W(8, "and")],
          ["was in the room,", W(8, "was")],
          ["would you pay it?", W(8, "would")],
        ]}
      />
    </AbsoluteFill>
  </Card>
);

export { Dust, Illustration, Ring, ease };
