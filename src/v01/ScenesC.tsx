// Footnote America · Video 01 · scenes 20–30 (Philadelphia → the number → today → close)
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, COND, Card, Chapter, Footnote, Illustration, Ink, Kicker, Pic, Quote, S, SANS, SERIF, SERIF_I, Star, TOTAL_SEC, Tag, W, Words, clamp01, easeIO, inOut, lerp, ramp } from "./kit";
import { SceneP, Shot } from "./ScenesA";
import { MissLine, Timeline } from "./ScenesB";

const K = (T: number, a: number, b: number) => clamp01((T - a) / (b - a));
const Vign: React.FC<{ o?: number }> = ({ o = 0.7 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(10,16,28,0) 45%, rgba(10,16,28,${o}) 100%)` }} />;

// ---------- 20 · SOFT INVITE ----------
export const S20: React.FC<SceneP> = ({ T }) => {
  const nat = ramp(T, W(20, "national") - 0.2, 0.5), st = ramp(T, W(20, "states") - 0.2, 0.5);
  return (
    <Card T={T}>
      <Chapter T={T} at={S(20)} n="IV" title="Philadelphia, 1787" />
      <Pic id="indhall" grade="photo" from={[0.5, 0.5, 1.0]} to={[0.5, 0.5, 1.06]} k={K(T, S(20), S(21))} style={{ opacity: 0.12 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <Kicker size={20} style={{ opacity: ramp(T, S(20), 0.5) }}>
            You are a delegate in 1787
          </Kicker>
          <div style={{ display: "flex", gap: 60, marginTop: 50, justifyContent: "center" }}>
            {[
              ["More power to the", "National government", nat],
              ["Keep it with the", "States", st],
            ].map(([a, b, k], i) => (
              <div key={i} style={{ width: 600, padding: "46px 40px", border: `1.5px solid ${i === 0 ? C.cream2 : C.cream2}`, background: "rgba(10,16,28,0.7)", opacity: k as number, transform: `translateY(${(1 - (k as number)) * 30}px)` }}>
                <div style={{ fontFamily: SERIF_I, fontSize: 30, color: C.cream2 }}>{a as string}</div>
                <div style={{ fontFamily: SERIF, fontSize: 56, color: C.cream, marginTop: 10 }}>{b as string}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 60, opacity: ramp(T, W(20, "Tell"), 0.5), display: "flex", alignItems: "center", gap: 16, justifyContent: "center" }}>
            <svg width="34" height="30" viewBox="0 0 34 30">
              <path d="M3 3h28v18H13l-7 6v-6H3z" fill="none" stroke={C.red} strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
            <Kicker size={20} color={C.cream}>
              Tell me in the comments
            </Kicker>
          </div>
        </div>
      </AbsoluteFill>
    </Card>
  );
};

// ---------- 21 · THE CONSTITUTION ----------
export const S21: React.FC<SceneP> = ({ T, b }) => {
  const tIns = W(21, "Instead"), tThe = W(21, "The"), tAnd = W(21, "and");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Shot T={T} a={S(21) - 0.4} b={tIns}>
        <Pic id="indhall" grade="photo" from={[0.45, 0.62, 1.0]} to={[0.45, 0.55, 1.15]} k={K(T, S(21), tIns)} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 30%, rgba(10,16,28,0.78) 62%)" }} />
        <Quote T={T} at={W(21, "Their") - 0.2} until={tIns} pre="…a Convention of delegates … at Philadelphia " key_="for the sole and express purpose of revising the Articles of Confederation" post="" src="Resolution of Congress, Feb. 21, 1787" inkAt={W(21, "revise") - 0.4} x={1060} y={250} w={720} size={38} />
        <Tag T={T} at={S(21) + 0.3} until={W(21, "Their")}>
          Independence Hall, Philadelphia · Carol M. Highsmith · Library of Congress
        </Tag>
        <Footnote T={T} at={W(21, "revise")} until={tIns} n="9">
          Journals of the Continental Congress, Feb. 21, 1787
        </Footnote>
      </Shot>
      <Shot T={T} a={tIns - 0.2} b={tThe}>
        <Pic id="christy" grade="paint" from={[0.62, 0.45, 1.25]} to={[0.45, 0.5, 1.05]} k={K(T, tIns, tThe)} />
        <Vign o={0.6} />
        <div style={{ position: "absolute", left: 120, top: 140, opacity: ramp(T, W(21, "closed") - 0.3, 0.5) }}>
          <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
            May – September 1787 · sessions kept secret
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, marginTop: 12, textShadow: "0 4px 30px rgba(0,0,0,0.95)", opacity: ramp(T, W(21, "entirely") - 0.2, 0.5) }}>
            Not a revision. A new framework.
          </div>
        </div>
        <Tag T={T} at={tIns + 0.3} until={tThe}>
          Scene at the Signing of the Constitution · Howard Chandler Christy, 1940 · U.S. Capitol
        </Tag>
      </Shot>
      <Shot T={T} a={tThe - 0.2} b={b + 0.6}>
        <Pic id="const1" from={[0.28, 0.06, 3.0]} to={[0.32, 0.12, 2.1]} k={K(T, tThe, b)} />
        <Vign />
        <div style={{ position: "absolute", right: 110, top: 520, textAlign: "right" }}>
          <div style={{ opacity: ramp(T, W(21, "September"), 0.3) }}>
            <div style={{ display: "inline-block", border: `3px solid ${C.red}`, padding: "12px 24px", transform: `rotate(-5deg) scale(${lerp(1.3, 1, ramp(T, W(21, "September"), 0.35))})`, background: "rgba(10,16,28,0.6)" }}>
              <span style={{ fontFamily: COND, fontSize: 60, color: C.red, letterSpacing: "0.08em" }}>SIGNED · SEPT. 17, 1787</span>
            </div>
          </div>
          <div style={{ marginTop: 40, opacity: ramp(T, tAnd, 0.5) }}>
            <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
              New government at work
            </Kicker>
            <div style={{ fontFamily: SERIF, fontSize: 80, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>1789</div>
          </div>
        </div>
        <Tag T={T} at={tThe + 0.3} until={b + 0.6}>
          The Constitution of the United States, page 1 · National Archives
        </Tag>
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 22 · OPEN LOOP 2 ----------
export const S22: React.FC<SceneP> = ({ T }) => (
  <Card T={T}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Star size={56} style={{ opacity: ramp(T, S(22), 0.5) }} />
      <div style={{ marginTop: 40 }}>
        <div style={{ fontFamily: SERIF, fontSize: 92, color: C.cream, opacity: ramp(T, W(22, "number") - 0.3, 0.6) }}>One number.</div>
        <div style={{ width: 120, height: 2, background: C.red, margin: "26px auto", opacity: ramp(T, W(22, "uncomfortable") - 0.6, 0.5) }} />
        <div style={{ fontFamily: SERIF_I, fontSize: 80, color: C.cream, opacity: ramp(T, W(22, "uncomfortable") - 0.2, 0.6) }}>One uncomfortable bargain.</div>
      </div>
    </AbsoluteFill>
  </Card>
);

// ---------- 23 · BEFORE THE NUMBER ----------
export const S23: React.FC<SceneP> = ({ T, b }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Chapter T={T} at={S(23)} n="V" title="The number" />
    <Pic id="const1" from={[0.5, 0.29, 2.2]} to={[0.42, 0.292, 3.0]} k={K(T, S(23) - 0.4, b)}>
    </Pic>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,16,28,0.9) 0%, rgba(10,16,28,0) 45%)" }} />
    <div style={{ position: "absolute", left: 120, right: 120, bottom: 110, display: "flex", gap: 80 }}>
      {[
        ["Southern delegates", "Count enslaved people for seats", W(23, "Southern")],
        ["Northern delegates", "Objected", W(23, "Northern")],
      ].map(([a, bb, t], i) => (
        <div key={i} style={{ flex: 1, opacity: ramp(T, (t as number) - 0.2, 0.5), borderTop: `2px solid ${i ? C.cream2 : C.red}`, paddingTop: 18 }}>
          <Kicker size={21} color={C.cream}>
            {a as string}
          </Kicker>
          <div style={{ fontFamily: SERIF, fontSize: 44, color: C.cream, marginTop: 10 }}>{bb as string}</div>
        </div>
      ))}
    </div>
    <Tag T={T} at={S(23) + 0.3} until={W(23, "Southern")} top={140}>
      Article I, Section 2 · “Representatives … shall be apportioned among the several States”
    </Tag>
  </AbsoluteFill>
);

// ---------- 24 · THE NUMBER ----------
export const S24: React.FC<SceneP> = ({ T, b }) => {
  const t35 = W(24, "three-fifths"), tLook = W(24, "Look"), tWord = W(24, "The", 1), tSays = W(24, "It"), tThat = W(24, "That");
  const big = inOut(T, t35 - 0.2, tLook - 0.1, 0.35, 0.4);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Pic id="const1" from={[0.4, 0.292, 3.0]} to={[0.18, 0.294, 6.2]} k={K(T, S(24) - 0.4, tThat)}>
        <Ink x0={0.104} y0={0.287} x1={0.292} y1={0.3} p={ramp(T, W(24, "three") - 0.1, 1.6, easeIO)} wash={0.45} />
      </Pic>
      <AbsoluteFill style={{ background: "rgba(10,16,28,0.0)" }} />
      <Vign o={0.75} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,16,28,0.92) 0%, rgba(10,16,28,0) 38%)", opacity: ramp(T, tThat - 0.3, 0.6) }} />
      {/* the huge 3/5 */}
      <AbsoluteFill style={{ background: `rgba(10,16,28,${0.82 * big})` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: big }}>
        <div style={{ fontFamily: SERIF, fontSize: 420, color: C.cream, lineHeight: 1, transform: `scale(${lerp(1.15, 1, big)})` }}>
          3<span style={{ color: C.red }}>/</span>5
        </div>
        <Kicker size={22} style={{ marginTop: 20 }}>
          of a person
        </Kicker>
      </AbsoluteFill>
      {/* search: the word never appears */}
      <div style={{ position: "absolute", right: 110, top: 150, width: 560, opacity: inOut(T, tWord - 0.3, tSays + 0.4, 0.4, 0.4), background: "rgba(10,16,28,0.92)", border: `1px solid ${C.rule}`, padding: "28px 34px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, borderBottom: `1px solid ${C.rule}`, paddingBottom: 18 }}>
          <svg width="28" height="28" viewBox="0 0 28 28">
            <circle cx="12" cy="12" r="8" fill="none" stroke={C.cream2} strokeWidth="2.5" />
            <path d="M18 18l7 7" stroke={C.cream2} strokeWidth="2.5" />
          </svg>
          <span style={{ fontFamily: SERIF_I, fontSize: 38, color: C.cream }}>{"slave".slice(0, Math.round(5 * ramp(T, W(24, "slave") - 0.3, 0.5)))}</span>
        </div>
        <div style={{ marginTop: 18, opacity: ramp(T, W(24, "never"), 0.4) }}>
          <Kicker size={20} color={C.red}>
            0 matches · Constitution of 1787
          </Kicker>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 200, textAlign: "center", opacity: ramp(T, tThat, 0.5) }}>
        <div style={{ display: "inline-flex", gap: 40, alignItems: "center" }}>
          {[
            ["The House", W(24, "House")],
            ["The Electoral College", W(24, "Electoral")],
            ["≈ 80 years", W(24, "eighty")],
          ].map(([l, t], i) => (
            <div key={i} style={{ opacity: ramp(T, (t as number) - 0.15, 0.4), padding: "16px 28px", border: `1.5px solid ${i === 2 ? C.red : C.cream2}`, background: "rgba(10,16,28,0.85)" }}>
              <Kicker size={22} color={C.cream}>
                {l as string}
              </Kicker>
            </div>
          ))}
        </div>
      </div>
      <Footnote T={T} at={W(24, "three") + 0.3} until={b} n="10">
        U.S. Constitution, Article I, Section 2, Clause 3 · National Archives
      </Footnote>
    </AbsoluteFill>
  );
};

// ---------- 25 · WHAT IT MEANS: the first House, from the text ----------
const SEATS: [string, number][] = [
  ["NH", 3], ["MA", 8], ["RI", 1], ["CT", 5], ["NY", 6], ["NJ", 4], ["PA", 8], ["DE", 1], ["MD", 6], ["VA", 10], ["NC", 5], ["SC", 5], ["GA", 3],
];
export const S25: React.FC<SceneP> = ({ T, b }) => {
  const seats: { st: string; i: number }[] = [];
  SEATS.forEach(([st, n]) => {
    for (let i = 0; i < n; i++) seats.push({ st, i });
  });
  const cx = 960, cy = 740;
  const radii = [260, 330, 400, 470];
  const per = [11, 15, 18, 21]; // 65 seats
  const pos: [number, number][] = [];
  radii.forEach((r, j) => {
    for (let i = 0; i < per[j]; i++) {
      const a = Math.PI * (1 - (i + 0.5) / per[j]);
      pos.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]);
    }
  });
  pos.sort((p, q) => Math.atan2(cy - q[1], q[0] - cx) - Math.atan2(cy - p[1], p[0] - cx));
  const deals = ramp(T, W(25, "deals") - 0.2, 0.6);
  return (
    <Card T={T}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center" }}>
        <Kicker size={21}>The first House · 65 seats · set in Article I, Section 2</Kicker>
      </div>
      {seats.map((s, i) => {
        const [x, y] = pos[i];
        const k = ramp(T, S(25) - 0.3 + i * 0.03, 0.5);
        const southern = ["MD", "VA", "NC", "SC", "GA"].includes(s.st);
        return <div key={i} style={{ position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: 32, background: southern ? `rgba(200,55,45,${0.35 + 0.6 * deals})` : C.cream2, opacity: k, transform: `scale(${k})` }} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center" }}>
        <div style={{ fontFamily: SERIF, fontSize: 64, color: C.cream, opacity: ramp(T, W(25, "single") - 0.2, 0.5) }}>Not one principle.</div>
        <div style={{ fontFamily: SERIF_I, fontSize: 64, color: C.cream, opacity: deals, marginTop: 6 }}>A set of deals.</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", opacity: ramp(T, W(25, "some") - 0.2, 0.5) }}>
        <Kicker size={20}>Red: Maryland, Virginia, the Carolinas and Georgia · 29 of 65 seats</Kicker>
      </div>
    </Card>
  );
};

// ---------- 26 · TODAY ----------
export const S26: React.FC<SceneP> = ({ T, b }) => {
  const tBut = W(26, "But"), tWe = W(26, "We");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Chapter T={T} at={S(26)} n="VI" title="Still with us" />
      <Shot T={T} a={S(26) - 0.4} b={tBut}>
        <Pic id="a14" from={[0.5, 0.3, 1.2]} to={[0.45, 0.4, 1.55]} k={K(T, S(26), tBut)} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0) 25%, rgba(10,16,28,0.8) 60%)" }} />
        <Quote T={T} at={S(26) + 0.4} until={tBut} pre="Representatives shall be apportioned … " key_="counting the whole number of persons in each State" post=", excluding Indians not taxed." src="14th Amendment, Section 2 · ratified 1868" inkAt={W(26, "replaced")} x={1060} y={260} w={720} size={38} />
        <Footnote T={T} at={W(26, "Amendment")} until={tBut} n="11">
          14th Amendment, Section 2 (1868) · National Archives
        </Footnote>
      </Shot>
      <Shot T={T} a={tBut - 0.2} b={tWe - 0.3}>
        <Pic id="capitol" grade="photo" from={[0.5, 0.5, 1.0]} to={[0.5, 0.42, 1.25]} k={K(T, tBut, tWe)} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,16,28,0.85) 0%, rgba(10,16,28,0.2) 60%)" }} />
        <div style={{ position: "absolute", left: 120, top: 260, width: 900 }}>
          <Kicker size={21} color={C.cream} style={{ opacity: ramp(T, tBut, 0.5) }}>
            The questions underneath
          </Kicker>
          {[
            ["How strong should the national government be?", W(26, "How")],
            ["What belongs to the states?", W(26, "What")],
            ["Who counts?", W(26, "who")],
          ].map(([q, t], i) => (
            <div key={i} style={{ fontFamily: SERIF, fontSize: 50, lineHeight: 1.3, color: C.cream, marginTop: 34, opacity: ramp(T, (t as number) - 0.15, 0.5), transform: `translateX(${(1 - ramp(T, (t as number) - 0.15, 0.6)) * -30}px)` }}>
              {q as string}
            </div>
          ))}
        </div>
        <Tag T={T} at={tBut + 0.3} until={tWe}>
          U.S. Capitol dome · Carol M. Highsmith · Library of Congress
        </Tag>
      </Shot>
      <Shot T={T} a={tWe - 0.35} b={b + 0.6}>
        <Pic id="const1" from={[0.25, 0.055, 2.6]} to={[0.24, 0.05, 3.1]} k={K(T, tWe, b)} />
        <Vign />
      </Shot>
    </AbsoluteFill>
  );
};

// ---------- 27 · SUMMARY ----------
export const S27: React.FC<SceneP> = ({ T }) => {
  const tNot = W(27, "Not");
  return (
    <Card T={T}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", opacity: inOut(T, S(27), W(27, "The", 1), 0.5, 0.4) }}>
        <Kicker size={20}>The official story</Kicker>
        <div style={{ fontFamily: SERIF, fontSize: 80, color: C.cream, marginTop: 20 }}>July 4, 1776</div>
      </div>
      <div style={{ opacity: 1 - ramp(T, tNot - 0.2, 0.5) }}>
        <Timeline
          T={T}
          title="The footnotes · thirteen years"
          items={[
            ["1776", "Declared", W(27, "declared")],
            ["1783", "Recognized", W(27, "recognized")],
            ["1789", "Built", W(27, "built")],
          ]}
        />
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: ramp(T, tNot - 0.1, 0.6) }}>
        <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream, textAlign: "center", lineHeight: 1.35 }}>
          Not one decision.
          <br />
          <span style={{ fontFamily: SERIF_I, opacity: ramp(T, W(27, "chain") - 0.2, 0.5) }}>A chain of agreements</span>
          <br />
          <span style={{ fontFamily: SERIF_I, fontSize: 46, color: C.cream2, opacity: ramp(T, W(27, "people") - 0.2, 0.5) }}>made by people who didn’t agree with each other.</span>
        </div>
      </AbsoluteFill>
    </Card>
  );
};

// ---------- 28 · FINAL OPEN LOOP ----------
export const S28: React.FC<SceneP> = ({ T, b }) => {
  const dark = ramp(T, W(28, "story") - 0.4, 2.2, easeIO);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Pic id="treatymap" grade="map" from={[0.4, 0.55, 1.1]} to={[0.12, 0.6, 1.9]} k={K(T, S(28) - 0.4, b)}>
        <MissLine p={1} />
        <div style={{ position: "absolute", left: "0%", top: "20%", width: "14.5%", height: "80%", background: "linear-gradient(90deg, rgba(10,16,28,0.95), rgba(10,16,28,0.5))", opacity: ramp(T, W(28, "beyond") - 0.3, 1.0) }} />
        <div style={{ position: "absolute", left: "1.5%", top: "52%", opacity: ramp(T, W(28, "beyond"), 0.8), lineHeight: 1.5 }}>
          <span style={{ fontFamily: SANS, fontWeight: 600, letterSpacing: "0.3em", fontSize: 26, color: C.cream }}>
            SPANISH
            <br />
            LOUISIANA
          </span>
        </div>
      </Pic>
      <Vign />
      <AbsoluteFill style={{ background: `rgba(10,16,28,${0.85 * dark})` }} />
      <div style={{ position: "absolute", left: 120, top: 150, opacity: inOut(T, S(28), W(28, "What"), 0.6, 0.5) }}>
        <Kicker size={21} color={C.cream} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
          1789
        </Kicker>
        <div style={{ fontFamily: SERIF, fontSize: 64, color: C.cream, textShadow: "0 4px 30px rgba(0,0,0,0.95)" }}>The map stops at the Mississippi</div>
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: dark }}>
        <div style={{ fontFamily: SERIF_I, fontSize: 60, color: C.cream }}>
          A story for another footnote<span style={{ color: C.red, fontFamily: SERIF }}>✱</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 29 · CLOSE ----------
export const S29: React.FC<SceneP> = ({ T }) => {
  const tThis = W(29, "This");
  return (
    <Card T={T}>
      <Pic id="mitchell" grade="map" from={[0.55, 0.45, 1.2]} to={[0.58, 0.43, 1.35]} k={K(T, S(29), S(29) + 30)} style={{ opacity: 0.1 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ opacity: inOut(T, S(29) - 0.2, tThis - 0.2, 0.5, 0.4), position: "absolute", top: 420, left: 0, right: 0 }}>
          <div style={{ fontFamily: SERIF, fontSize: 80, color: C.cream, lineHeight: 1.25 }}>Which deal shaped America the most?</div>
          <div style={{ marginTop: 40, opacity: ramp(T, W(29, "Every"), 0.5) }}>
            <Kicker size={20} color={C.cream}>
              Every source is linked in the description
            </Kicker>
          </div>
        </div>
        <div style={{ opacity: ramp(T, tThis - 0.1, 0.8) }}>
          <Star size={70} style={{ display: "block", marginBottom: 26, transform: `rotate(${lerp(-40, 0, ramp(T, tThis, 1.2))}deg)` }} />
          <div style={{ fontFamily: SERIF, fontSize: 96, color: C.cream, letterSpacing: "0.04em" }}>FOOTNOTE AMERICA</div>
          <div style={{ marginTop: 20 }}>
            <Kicker size={22}>The story behind the headline</Kicker>
          </div>
          <div style={{ fontFamily: SERIF_I, fontSize: 54, color: C.cream, marginTop: 50, opacity: ramp(T, W(29, "We") - 0.1, 0.6) }}>We read the footnotes.</div>
        </div>
      </AbsoluteFill>
      {/* flag-stripe divider: red · cream · navy */}
      <div style={{ position: "absolute", left: 760, width: 400, top: 870, display: "flex", height: 6, opacity: ramp(T, tThis, 0.8) }}>
        <div style={{ flex: 1, background: C.red }} />
        <div style={{ flex: 1, background: C.cream }} />
        <div style={{ flex: 1, background: "#2a3a63" }} />
      </div>
    </Card>
  );
};

// ---------- 30 · END SCREEN ----------
export const S30: React.FC<SceneP> = ({ T, a }) => (
  <Card T={T}>
    <Pic id="mitchell" grade="map" from={[0.55, 0.45, 1.3]} to={[0.6, 0.42, 1.5]} k={K(T, a, TOTAL_SEC)} style={{ opacity: 0.12 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: ramp(T, a, 0.8) }}>
      <Star size={40} />
      <div style={{ fontFamily: SERIF, fontSize: 44, color: C.cream, marginTop: 12, letterSpacing: "0.04em" }}>FOOTNOTE AMERICA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", opacity: ramp(T, a + 0.5, 0.8) }}>
      <Kicker size={21}>Next footnote · Why the U.S. has six time zones</Kicker>
    </div>
  </Card>
);

export { Illustration, Ink, Words, Tag };
